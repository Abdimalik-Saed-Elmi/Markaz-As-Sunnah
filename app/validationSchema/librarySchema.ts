import { z } from "zod";

// Base schema for library book fields
const libraryBaseSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title cannot exceed 255 characters"),
  author: z.string().min(1, "Author is required").max(255, "Author cannot exceed 255 characters"),
  isbn: z.string().min(1, "ISBN is required").max(20, "ISBN cannot exceed 20 characters"),
  quantity: z.number().int().positive("Quantity must be a positive number"),
  category: z.string().optional(),
});

// Schema for creating a new library book
export const createLibrarySchema = libraryBaseSchema;

// Schema for updating a library book (all fields optional except id)
export const updateLibrarySchema = libraryBaseSchema.partial().extend({
  id: z.string().min(1, "Library book ID is required"),
});

// Schema for getting or deleting a library book by ID
export const libraryIdSchema = z.object({
  id: z.string().min(1, "Library book ID is required"),
});

// Base schema for borrowed book fields
const borrowedBookBaseSchema = z.object({
  libraryId: z.string().min(1, "Book is required"),
  studentId: z.string().min(1, "Student is required"),
  borrowedAt: z.string().min(1, "Borrow date is required"),
  dueDate: z.string().min(1, "Due date is required"),
  returnedAt: z.string().optional(),
});

// Schema for creating a new borrowed book
export const createBorrowedBookSchema = borrowedBookBaseSchema;

// Schema for updating a borrowed book (all fields optional except id)
export const updateBorrowedBookSchema = borrowedBookBaseSchema.partial().extend({
  id: z.string().min(1, "Borrowed book ID is required"),
});

// Schema for getting or deleting a borrowed book by ID
export const borrowedBookIdSchema = z.object({
  id: z.string().min(1, "Borrowed book ID is required"),
});

// Schema for returning a book
export const returnBookSchema = z.object({
  id: z.string().min(1, "Borrowed book ID is required"),
  returnedAt: z.string().min(1, "Return date is required"),
}); 