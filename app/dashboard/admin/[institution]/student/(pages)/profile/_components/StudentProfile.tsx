'use client'
import React, { useRef, useCallback, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MapPin, Calendar, GraduationCap, Users, Award, BookOpen, Clock, FileText, User, IdCard, FileDown, Loader2, Pencil } from 'lucide-react';
import ProfileImageUpload from './ProfileImageUpload';
import StudentIdCard from './StudentIdCard';
import { BilingualText } from '@/components/ui/BilingualText';
import { t } from '@/lib/i18n/forms';
import { useInstitutionSlug } from '@/lib/useInstitutionSlug';
import { pathForAdminInstitution } from '@/lib/institutions';

const orNotProvided = (v: string | null | undefined) =>
    (v != null && v !== "" ? v : t.common.notProvided.en);

const StudentProfile = ({ student }: { student: any }) => {
    const idCardRef = useRef<HTMLDivElement>(null);
    const [downloadingPdf, setDownloadingPdf] = useState(false);

    const downloadIdCardPdf = useCallback(async () => {
        const el = idCardRef.current;
        if (!el) return;
        setDownloadingPdf(true);
        try {
            await new Promise((r) => setTimeout(r, 400));
            const [html2canvas, jsPDF] = await Promise.all([
                import('html2canvas').then((m) => m.default),
                import('jspdf').then((m) => m.default),
            ]);
            const canvas = await html2canvas(el, {
                scale: 4,
                useCORS: true,
                allowTaint: false,
                logging: false,
                backgroundColor: '#0f1c18',
                imageTimeout: 8000,
                onclone: (_clonedDoc, cloneEl) => {
                    const imgs = cloneEl.querySelectorAll('img');
                    imgs.forEach((img) => {
                        if (img.complete && img.naturalWidth > 0) return;
                        (img as HTMLImageElement).style.imageRendering = 'auto';
                    });
                },
            });
            const imgData = canvas.toDataURL('image/png', 1.0);
            const cardWidthMm = 132;
            const cardHeightMm = 79;
            const pdf = new (jsPDF as typeof import('jspdf').default)({
                orientation: 'landscape',
                unit: 'mm',
                format: [cardWidthMm, cardHeightMm],
            });
            pdf.addImage(imgData, 'PNG', 0, 0, cardWidthMm, cardHeightMm);
            const name = `${student.firstName}_${student.lastName}_Student_ID_Card`.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_.-]/g, '');
            pdf.save(`${name}.pdf`);
        } catch (e) {
            console.error('Failed to download student ID card PDF', e);
        } finally {
            setDownloadingPdf(false);
        }
    }, [student.firstName, student.lastName]);

    const attendancePercentage = React.useMemo(() => {
        if (!student.attendances || student.attendances.length === 0) return 0;
        const presentCount = student.attendances.filter(
            (a: any) => a.status === 'PRESENT' || a.status === 'LATE'
        ).length;
        return Math.round((presentCount / student.attendances.length) * 100);
    }, [student.attendances]);
    const averageGrade = 'A';

    const [filteredAttendances, setFilteredAttendances] = React.useState<any[]>(student.attendances || []);

    React.useEffect(() => {
        if (student.attendances) {
            setFilteredAttendances(student.attendances);
        }
    }, [student.attendances]);

    return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h2 className="text-xl font-semibold text-gray-800">
                    {student.firstName} {student.lastName}
                </h2>
                <Link href={pathForAdminInstitution(institutionSlug, `/student/edit/${student.id}`)}>
                    <Button variant="default" className="gap-2">
                        <Pencil className="w-4 h-4" />
                        Edit Profile
                    </Button>
                </Link>
            </div>
            <Tabs defaultValue="profile" className="w-full">
                <TabsList className="mb-4 bg-white/80 border border-slate-200 shadow-sm">
                    <TabsTrigger value="profile" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                        <User className="w-4 h-4" />
                        Profile
                    </TabsTrigger>
                    <TabsTrigger value="id-card" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                        <IdCard className="w-4 h-4" />
                        ID Card
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="id-card" className="mt-0">
                    <div className="flex flex-col items-center gap-4">
                        <div className="flex justify-center py-8 bg-slate-100 rounded-xl border-2 border-dashed border-slate-200 min-h-[380px] items-center w-full">
                            <div ref={idCardRef} className="inline-block">
                                <StudentIdCard student={student} />
                            </div>
                        </div>
                        <Button
                            onClick={downloadIdCardPdf}
                            disabled={downloadingPdf}
                            variant="default"
                            className="gap-2"
                        >
                            {downloadingPdf ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Generating PDF...
                                </>
                            ) : (
                                <>
                                    <FileDown className="w-4 h-4" />
                                    Download ID Card as PDF
                                </>
                            )}
                        </Button>
                    </div>
                </TabsContent>

                <TabsContent value="profile" className="mt-0">
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Left Section - Student Profile */}
                        <div className="md:w-1/3 space-y-6">
                            <Card className="bg-white/80 backdrop-blur-md overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <div className="relative h-40 bg-gradient-to-r from-blue-600 to-indigo-600">
                                    <div className="absolute inset-0 bg-[url('/patterns/grid.svg')] opacity-10"></div>
                                    <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                                        <div className="relative">
                                            <ProfileImageUpload
                                                studentId={student.id}
                                                currentImage={student.profilePicture}
                                                studentName={`${student.firstName} ${student.lastName}`}
                                            />
                                            <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1 border-2 border-white">
                                                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <CardContent className="pt-20 pb-6">
                                    <div className="text-center space-y-4">
                                        <div>
                                            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text">
                                                {student.firstName} {student.lastName}
                                            </h2>
                                            <div className="flex items-center justify-center gap-2 mt-2">
                                                <Badge variant="outline" className="bg-blue-50/50 text-blue-600 border-blue-200">
                                                    {student.studentId || 'Not assigned'}
                                                </Badge>
                                                <Badge variant="outline" className="bg-indigo-50/50 text-indigo-600 border-indigo-200">
                                                    {new Date(student.admissionDate).toLocaleDateString()}
                                                </Badge>
                                            </div>
                                        </div>

                                        <div className="flex justify-center gap-2">
                                            <Badge className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white">
                                                {student.gender}
                                            </Badge>
                                        </div>

                                        <div className="space-y-3 pt-4 border-t">
                                            {student.email && (
                                                <div className="flex items-center justify-center gap-2 group">
                                                    <div className="p-2 rounded-full bg-blue-50 group-hover:bg-blue-100 transition-colors">
                                                        <Mail className="w-4 h-4 text-blue-600" />
                                                    </div>
                                                    <span className="text-gray-600 group-hover:text-blue-600 transition-colors">{student.email}</span>
                                                </div>
                                            )}
                                            {student.phone && (
                                                <div className="flex items-center justify-center gap-2 group">
                                                    <div className="p-2 rounded-full bg-green-50 group-hover:bg-green-100 transition-colors">
                                                        <Phone className="w-4 h-4 text-green-600" />
                                                    </div>
                                                    <span className="text-gray-600 group-hover:text-green-600 transition-colors">{student.phone}</span>
                                                </div>
                                            )}
                                            {student.address && (
                                                <div className="flex items-center justify-center gap-2 group">
                                                    <div className="p-2 rounded-full bg-purple-50 group-hover:bg-purple-100 transition-colors">
                                                        <MapPin className="w-4 h-4 text-purple-600" />
                                                    </div>
                                                    <span className="text-gray-600 group-hover:text-purple-600 transition-colors">{student.address}</span>
                                                </div>
                                            )}
                                            {student.dateOfBirth && (
                                                <div className="flex items-center justify-center gap-2 group">
                                                    <div className="p-2 rounded-full bg-amber-50 group-hover:bg-amber-100 transition-colors">
                                                        <Calendar className="w-4 h-4 text-amber-600" />
                                                    </div>
                                                    <span className="text-gray-600 group-hover:text-amber-600 transition-colors">
                                                        {new Date(student.dateOfBirth).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Quick Stats */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                                    <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                        <Award className="w-5 h-5 text-indigo-600" />
                                        Performance Overview
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 pt-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Attendance Rate</span>
                                            <span className="font-medium text-blue-600">{attendancePercentage}%</span>
                                        </div>
                                        <Progress value={attendancePercentage} className="h-2" />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Average Grade</span>
                                            <span className="font-medium text-green-600">{averageGrade}</span>
                                        </div>
                                        <Progress value={90} className="h-2" />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Parent Information */}
                            {student.parent && (
                                <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                    <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50">
                                        <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                            <Users className="w-5 h-5 text-emerald-600" />
                                            Parent Information
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-4">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 rounded-full bg-emerald-50">
                                                    <Users className="w-5 h-5 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800">{student.parent.firstName} {student.parent.lastName}</p>
                                                    <p className="text-sm text-gray-500">{student.parent.occupation || "Not specified"}</p>
                                                </div>
                                            </div>
                                            <div className="space-y-2 pl-12">
                                                {student.parent.phone && (
                                                    <div className="flex items-center gap-2 group">
                                                        <Phone className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                                                        <span className="text-sm text-gray-600 group-hover:text-emerald-600 transition-colors">
                                                            {student.parent.phone}
                                                        </span>
                                                    </div>
                                                )}
                                                {student.parent.email && (
                                                    <div className="flex items-center gap-2 group">
                                                        <Mail className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                                                        <span className="text-sm text-gray-600 group-hover:text-emerald-600 transition-colors">
                                                            {student.parent.email}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Address Details */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                                    <CardTitle className="text-lg font-semibold text-gray-800">
                                        <BilingualText {...t.formSections.addressDetails} as="span" />
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.region} as="span" />:</span><span className="font-medium">{orNotProvided(student.addressRegion)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.district} as="span" />:</span><span className="font-medium">{orNotProvided(student.addressDistrict)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.neighborhood} as="span" />:</span><span className="font-medium">{orNotProvided(student.addressNeighborhood)}</span></div>
                                </CardContent>
                            </Card>

                            {/* Clan Details */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                                    <CardTitle className="text-lg font-semibold text-gray-800">
                                        <BilingualText {...t.formSections.clanDetails} as="span" />
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.clan} as="span" />:</span><span className="font-medium">{orNotProvided(student.clanName)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.subClan} as="span" />:</span><span className="font-medium">{orNotProvided(student.clanSub)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.lineage} as="span" />:</span><span className="font-medium">{orNotProvided(student.clanLineage)}</span></div>
                                </CardContent>
                            </Card>

                            {/* Guarantor Information */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                                    <CardTitle className="text-lg font-semibold text-gray-800">
                                        <BilingualText {...t.formSections.guarantorInfo} as="span" />
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.hasGuarantor} as="span" />:</span><span className="font-medium"><BilingualText {...(student.hasGuarantor ? t.common.yes : t.common.no)} as="span" /></span></div>
                                    {student.hasGuarantor && (
                                        <>
                                            <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.guarantorName} as="span" />:</span><span className="font-medium">{orNotProvided(student.guarantorName)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.guarantorPhone} as="span" />:</span><span className="font-medium">{orNotProvided(student.guarantorPhone)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.relationship} as="span" />:</span><span className="font-medium">{orNotProvided(student.guarantorRelationship)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.guarantorAddress} as="span" />:</span><span className="font-medium">{orNotProvided(student.guarantorAddress)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.idNumber} as="span" />:</span><span className="font-medium">{orNotProvided(student.guarantorIdNumber)}</span></div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Attachments */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                                    <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-indigo-600" />
                                        <BilingualText {...t.formSections.attachments} as="span" />
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600"><BilingualText {...t.fields.medicalCertificate} as="span" />:</span>
                                        <span className="font-medium">
                                            {student.medicalCertificateUrl ? (
                                                <a href={student.medicalCertificateUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                                                    <BilingualText {...t.fields.viewDocument} as="span" />
                                                </a>
                                            ) : (
                                                orNotProvided(null)
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between"><span className="text-gray-600"><BilingualText {...t.fields.identityDocType} as="span" />:</span><span className="font-medium">{orNotProvided(student.identityDocType)}</span></div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600"><BilingualText {...t.fields.identityDocument} as="span" />:</span>
                                        <span className="font-medium">
                                            {student.identityDocUrl ? (
                                                <a href={student.identityDocUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                                                    <BilingualText {...t.fields.viewDocument} as="span" />
                                                </a>
                                            ) : (
                                                orNotProvided(null)
                                            )}
                                        </span>
                                    </div>
                                    {Array.isArray(student.otherAttachments) && student.otherAttachments.length > 0 && (
                                        <>
                                            {student.otherAttachments.map((att: { label?: string; url?: string }, i: number) => (
                                                <div key={i} className="flex justify-between items-center">
                                                    <span className="text-gray-600">{att?.label ?? "Attachment"}:</span>
                                                    <span className="font-medium">
                                                        {att?.url ? (
                                                            <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                                                                <BilingualText {...t.fields.viewDocument} as="span" />
                                                            </a>
                                                        ) : (
                                                            orNotProvided(null)
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Section - Student Relations */}
                        <div className="flex flex-col md:w-2/3 gap-6">
                            {/* Current Classroom */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                                    <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                        <BookOpen className="w-5 h-5 text-blue-600" />
                                        Class Enrollment
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {student.studentClassroom && student.studentClassroom.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead>
                                                    <tr className="bg-gray-50/50">
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Branch</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Academic Year</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Enrolled Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200">
                                                    {student.studentClassroom.map((enrollment: any) => (
                                                        <tr key={enrollment.id} className="hover:bg-blue-50/50 transition-colors duration-200">
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="p-1.5 rounded-full bg-blue-50">
                                                                        <BookOpen className="w-4 h-4 text-blue-600" />
                                                                    </div>
                                                                    <span className="font-medium text-blue-600">{enrollment.classroom?.className}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <Badge variant="outline" className="bg-indigo-50/50 text-indigo-600 border-indigo-200">
                                                                    {enrollment.classroom?.grade?.gradeName}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-gray-600">{enrollment.classroom?.academicYear}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <div className="flex items-center gap-2 text-gray-500">
                                                                    <Clock className="w-4 h-4" />
                                                                    {new Date(enrollment.enrolledAt).toLocaleDateString()}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                                                <BookOpen className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <p className="text-gray-600">No class enrollment found.</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Exam Results */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardHeader className="bg-gradient-to-r from-purple-50 to-violet-50">
                                    <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                        <GraduationCap className="w-5 h-5 text-purple-600" />
                                        Exam Results
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {student.examResults && student.examResults.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead>
                                                    <tr className="bg-gray-50/50">
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Exam</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Subject</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Score</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Branch</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200">
                                                    {student.examResults.map((result: any) => (
                                                        <tr key={result.id} className="hover:bg-purple-50/50 transition-colors duration-200">
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="p-1.5 rounded-full bg-purple-50">
                                                                        <GraduationCap className="w-4 h-4 text-purple-600" />
                                                                    </div>
                                                                    <span className="font-medium text-purple-600">{result.exam?.examName}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-gray-600">{result.exam?.course?.subject?.subjectName}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap font-semibold text-gray-800">{result.score}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <Badge className={`${result.grade === 'A' ? 'bg-green-100 text-green-800' :
                                                                    result.grade === 'B' ? 'bg-blue-100 text-blue-800' :
                                                                        result.grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                                                                            result.grade === 'D' ? 'bg-orange-100 text-orange-800' :
                                                                                'bg-red-100 text-red-800'
                                                                    }`}>
                                                                    {result.grade}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <div className="flex items-center gap-2 text-gray-500">
                                                                    <Calendar className="w-4 h-4" />
                                                                    {new Date(result.exam?.examDate).toLocaleDateString()}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <div className="mx-auto w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center mb-4">
                                                <GraduationCap className="w-6 h-6 text-purple-600" />
                                            </div>
                                            <p className="text-gray-600">No exam results found.</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Attendance Records */}
                            <Card className="bg-white/80 backdrop-blur-md border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                                <CardContent>
                                    {student.attendances && student.attendances.length > 0 ? (
                                        (() => {
                                            const [classFilter, setClassFilter] = React.useState<string>('all');
                                            const [statusFilter, setStatusFilter] = React.useState<string>('all');
                                            const [filteredAttendances, setFilteredAttendances] = React.useState<any[]>(student.attendances);

                                            // Apply filters when either filter changes
                                            React.useEffect(() => {
                                                let results = [...student.attendances];

                                                // Apply class filter
                                                if (classFilter !== 'all') {
                                                    results = results.filter((attendance) =>
                                                        attendance.classroomId === classFilter
                                                    );
                                                }

                                                // Apply status filter
                                                if (statusFilter !== 'all') {
                                                    results = results.filter((attendance) =>
                                                        attendance.status === statusFilter
                                                    );
                                                }

                                                setFilteredAttendances(results);
                                            }, [classFilter, statusFilter, student.attendances]);

                                            return (
                                                <>
                                                    <div className="mb-4">
                                                        <div className="flex items-center justify-between flex-wrap gap-3">
                                                            <div className="flex flex-wrap gap-3 items-center">
                                                                <div className="text-sm font-medium text-gray-600">
                                                                    <span className="mr-2">Class:</span>
                                                                    <select
                                                                        className="py-1 px-3 bg-amber-50 border border-amber-200 rounded-md text-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-300"
                                                                        value={classFilter}
                                                                        onChange={(e) => setClassFilter(e.target.value)}
                                                                    >
                                                                        <option value="all">All Classes</option>
                                                                        {Array.from(new Set(student.attendances.map((a: any) => a.classroomId)))
                                                                            .map((classId: any) => {
                                                                                const className = student.attendances.find((a: any) => a.classroomId === classId)?.classroom?.className;
                                                                                return (
                                                                                    <option key={classId} value={classId}>
                                                                                        {className || 'Unknown Class'}
                                                                                    </option>
                                                                                );
                                                                            })
                                                                        }
                                                                    </select>
                                                                </div>
                                                                <div className="text-sm font-medium text-gray-600">
                                                                    <span className="mr-2">Status:</span>
                                                                    <select
                                                                        className="py-1 px-3 bg-amber-50 border border-amber-200 rounded-md text-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-300"
                                                                        value={statusFilter}
                                                                        onChange={(e) => setStatusFilter(e.target.value)}
                                                                    >
                                                                        <option value="all">All Status</option>
                                                                        <option value="PRESENT">Present</option>
                                                                        <option value="LATE">Late</option>
                                                                        <option value="ABSENT">Absent</option>
                                                                    </select>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex items-center gap-1">
                                                                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                                                    <span className="text-xs text-gray-600">Present</span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                                                    <span className="text-xs text-gray-600">Late</span>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                                                    <span className="text-xs text-gray-600">Absent</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="overflow-x-auto">
                                                        <table className="min-w-full divide-y divide-gray-200">
                                                            <thead>
                                                                <tr className="bg-gray-50/50">
                                                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                                                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class</th>
                                                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Recorded By</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-gray-200">
                                                                {filteredAttendances.map((attendance: any) => (
                                                                    <tr key={attendance.id} className="hover:bg-amber-50/50 transition-colors duration-200">
                                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                                            <div className="flex items-center gap-2">
                                                                                <div className="p-1.5 rounded-full bg-amber-50">
                                                                                    <Calendar className="w-4 h-4 text-amber-600" />
                                                                                </div>
                                                                                <span className="font-medium text-gray-700">
                                                                                    {new Date(attendance.date).toLocaleDateString('en-US', {
                                                                                        weekday: 'short',
                                                                                        month: 'short',
                                                                                        day: 'numeric'
                                                                                    })}
                                                                                </span>
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                                            <Badge className={`${attendance.status === 'PRESENT' ? 'bg-green-100 text-green-800' :
                                                                                attendance.status === 'LATE' ? 'bg-amber-100 text-amber-800' :
                                                                                    'bg-red-100 text-red-800'
                                                                                }`}>
                                                                                {attendance.status.toLowerCase()}
                                                                            </Badge>
                                                                        </td>
                                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                                            <div className="flex items-center">
                                                                                <span className="text-indigo-600 font-medium">
                                                                                    {attendance.classroom?.className || 'Unknown'}
                                                                                </span>
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                                                                            <div className="flex items-center gap-2">
                                                                                <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
                                                                                    <span className="text-xs font-medium text-gray-600">
                                                                                        {attendance.assignedBy?.email.substring(0, 2).toUpperCase()}
                                                                                    </span>
                                                                                </div>
                                                                                <span>{attendance.assignedBy?.email.split('@')[0]}</span>
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </>
                                            );
                                        })()
                                    ) : (
                                        <div className="text-center py-8">
                                            <div className="mx-auto w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mb-4">
                                                <Clock className="w-6 h-6 text-amber-600" />
                                            </div>
                                            <p className="text-gray-600">No attendance records found.</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default StudentProfile;