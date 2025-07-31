"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import axios from "axios";
import { API } from "@/lib/config";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import Loading from "@/app/loading";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Info, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

// Form schema validation
const formSchema = z.object({
  studentId: z.string({
    required_error: "Please select a student",
  }),
  categoryId: z.string({
    required_error: "Please select a fee category",
  }),
  academicPeriodId: z.string({
    required_error: "Please select an academic period",
  }),
  amount: z.coerce.number({
    required_error: "Amount is required",
    invalid_type_error: "Amount must be a number",
  }).positive({
    message: "Amount must be positive",
  }),
  dueDate: z.date({
    required_error: "Please select a due date",
  }),
  term: z.string().optional(),
  installments: z.enum(["FULL", "INSTALLMENT_1", "INSTALLMENT_2", "INSTALLMENT_3"], {
    required_error: "Please select an installment option",
  }),
  description: z.string().optional(),
});

// Student search component
const StudentSearch = ({ value, onChange, students, isLoading }: {
  value: string;
  onChange: (value: string) => void;
  students: any[];
  isLoading: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const filteredStudents = useMemo(() => {
    if (!students) return [];
    if (!searchValue.trim()) return students;
    
    const searchTerm = searchValue.toLowerCase();
    return students.filter((student: any) => 
      student.firstName?.toLowerCase().includes(searchTerm) ||
      student.lastName?.toLowerCase().includes(searchTerm) ||
      student.studentId?.toLowerCase().includes(searchTerm)
    );
  }, [students, searchValue]);

  const selectedStudent = students?.find((student: any) => student.id === value);

  if (isLoading) {
    return (
      <div className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground">
        Loading students...
      </div>
    );
  }

  return (
    <Command className="overflow-visible bg-transparent">
      <div
        className="group border border-input px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 rounded-md"
      >
        <div className="flex gap-1 flex-wrap">
          {selectedStudent && (
            <Badge variant="secondary" className="rounded-sm px-1 font-normal">
              {selectedStudent.firstName} {selectedStudent.lastName} ({selectedStudent.studentId})
              <button
                className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    onChange("");
                  }
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={() => onChange("")}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            </Badge>
          )}
          <CommandInput
            placeholder={selectedStudent ? "Search for another student..." : "Search students by name or ID..."}
            value={searchValue}
            onValueChange={setSearchValue}
            className="ml-2 bg-transparent outline-none placeholder:text-muted-foreground flex-1 min-w-[120px]"
            onFocus={() => setOpen(true)}
          />
        </div>
      </div>
      <div className="relative mt-2">
        {open && (
          <div className="absolute w-full z-10 top-0 rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in">
            <CommandList className="max-h-60 overflow-auto">
              <CommandEmpty>No students found.</CommandEmpty>
              <CommandGroup>
                {filteredStudents.map((student: any) => (
                  <CommandItem
                    key={student.id}
                    onSelect={() => {
                      onChange(student.id);
                      setOpen(false);
                      setSearchValue("");
                    }}
                    className="cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4 opacity-50" />
                      <span>
                        {student.firstName} {student.lastName} ({student.studentId})
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </div>
        )}
      </div>
    </Command>
  );
};

export default function FeeForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [assignedFeeAmount, setAssignedFeeAmount] = useState<number | null>(null);
  const [isLoadingAssignedFee, setIsLoadingAssignedFee] = useState(false);

  // Form definition
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentId: "",
      categoryId: "",
      academicPeriodId: "",
      amount: undefined,
      term: "",
      installments: "FULL",
      description: "",
    },
  });

  // Watch for changes in studentId and academicPeriodId
  const watchedStudentId = form.watch("studentId");
  const watchedAcademicPeriodId = form.watch("academicPeriodId");

  // Fetch students
  const { data: students, isLoading: isLoadingStudents } = useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/student`);
      return response.data;
    },
  });

  // Fetch fee categories
  const { data: categories, isLoading: isLoadingCategories } = useQuery({
    queryKey: ["fee-categories"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/finance/category`);
      return response.data;
    },
  });

  // Fetch academic periods
  const { data: academicPeriods, isLoading: isLoadingPeriods } = useQuery({
    queryKey: ["academic-periods"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/academic/period`);
      return response.data;
    },
  });

  // Fetch assigned fee amount when student and academic period are selected
  useEffect(() => {
    const fetchAssignedFeeAmount = async () => {
      if (watchedStudentId && watchedAcademicPeriodId) {
        setIsLoadingAssignedFee(true);
        try {
          const response = await axios.get(`${API}/admin/finance/assign`, {
            params: {
              studentId: watchedStudentId,
              academicPeriodId: watchedAcademicPeriodId,
              feeType: 'TUITION',
              isActive: 'true'
            }
          });

          if (response.data.success && response.data.data.length > 0) {
            // Get the most recent active tuition fee
            const tuitionFees = response.data.data.filter((fee: any) => 
              fee.feeType === 'TUITION' && fee.isActive
            );
            
            if (tuitionFees.length > 0) {
              const latestFee = tuitionFees[0]; // Already sorted by effectiveFrom desc
              setAssignedFeeAmount(latestFee.amount);
              // Auto-populate the amount field
              form.setValue("amount", latestFee.amount);
              toast.success(`Auto-populated amount: $${latestFee.amount} from assigned tuition fee`);
            } else {
              setAssignedFeeAmount(null);
            }
          } else {
            setAssignedFeeAmount(null);
          }
        } catch (error) {
          console.error("Error fetching assigned fee amount:", error);
          setAssignedFeeAmount(null);
        } finally {
          setIsLoadingAssignedFee(false);
        }
      } else {
        setAssignedFeeAmount(null);
      }
    };

    fetchAssignedFeeAmount();
  }, [watchedStudentId, watchedAcademicPeriodId, form]);

  // Create mutation to submit the form
  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      setIsLoading(true);
      
      // Format the date to ISO string for the API
      const payload = {
        ...values,
        dueDate: values.dueDate.toISOString(),
      };
      
      const response = await axios.post(`${API}/admin/finance/fee`, payload);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Fee added successfully");
      queryClient.invalidateQueries({ queryKey: ["fees"] });
      router.push("/dashboard/admin/finance/fee");
    },
    onError: (error: any) => {
      console.error("Error creating fee:", error);
      toast.error(error.response?.data?.error || "Failed to create fee");
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  // Form submission handler
  const onSubmit = (values: z.infer<typeof formSchema>) => {
    mutation.mutate(values);
  };

  // Loading state handling
  if (isLoadingStudents || isLoadingCategories || isLoadingPeriods) {
    return <Loading />;
  }

  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Add New Fee</h1>
        <p className="text-gray-500">Create a new fee record for a student</p>
      </div>

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Fee Information</CardTitle>
          <CardDescription>Enter the details for the new fee</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="studentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student</FormLabel>
                      <FormControl>
                        <StudentSearch
                          value={field.value}
                          onChange={field.onChange}
                          students={students || []}
                          isLoading={isLoadingStudents}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fee Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories?.map((category: any) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="academicPeriodId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Academic Period</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an academic period" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {academicPeriods?.map((period: any) => (
                            <SelectItem key={period.id} value={period.id}>
                              {period.term} ({period.academicYear})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            className="pl-8"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      {assignedFeeAmount && (
                        <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-2 rounded-md">
                          <Info className="w-4 h-4" />
                          <span>Auto-populated from assigned tuition fee: ${assignedFeeAmount}</span>
                        </div>
                      )}
                      {isLoadingAssignedFee && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          <span>Loading assigned fee amount...</span>
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Due Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="term"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Term</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Term 1, Semester 1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="installments"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Installments</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select installment option" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="FULL">Full Payment</SelectItem>
                          <SelectItem value="INSTALLMENT_1">Installment 1</SelectItem>
                          <SelectItem value="INSTALLMENT_2">Installment 2</SelectItem>
                          <SelectItem value="INSTALLMENT_3">Installment 3</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter any additional notes or description for this fee"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/admin/finance/fee")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Creating..." : "Create Fee"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
