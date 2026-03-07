'use client';

import React, { useRef, useCallback, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import TeacherIdCard from './TeacherIdCard';
import { User, IdCard, Pencil, FileDown, Loader2 } from 'lucide-react';

const orNotProvided = (v: string | null | undefined) => (v != null && v !== "" ? v : "Not provided");

const TeacherProfile = ({ teacher }: { teacher: any }) => {
    const idCardRef = useRef<HTMLDivElement>(null);
    const [downloadingPdf, setDownloadingPdf] = useState(false);

    const downloadIdCardPdf = useCallback(async () => {
        const el = idCardRef.current;
        if (!el) return;
        setDownloadingPdf(true);
        try {
            // Brief delay so profile image and QR code are fully rendered at full resolution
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
                backgroundColor: '#1e293b',
                imageTimeout: 8000,
                onclone: (clonedDoc, cloneEl) => {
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
            const name = `${teacher.firstName}_${teacher.lastName}_ID_Card`.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_.-]/g, '');
            pdf.save(`${name}.pdf`);
        } catch (e) {
            console.error('Failed to download ID card PDF', e);
        } finally {
            setDownloadingPdf(false);
        }
    }, [teacher.firstName, teacher.lastName]);

    return (
        <div className="p-6 bg-gray-50 dark:bg-slate-900/30 rounded-lg shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-100">
                    {teacher.firstName} {teacher.lastName}
                </h2>
                <Link href={`/dashboard/admin/teacher/edit/${teacher.id}`}>
                    <Button variant="default" className="gap-2">
                        <Pencil className="w-4 h-4" />
                        Edit Profile
                    </Button>
                </Link>
            </div>
            <Tabs defaultValue="profile" className="w-full">
                <TabsList className="mb-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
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
                        <div className="flex justify-center py-8 bg-slate-100 dark:bg-slate-900/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 min-h-[380px] items-center w-full">
                            <div ref={idCardRef} className="inline-block">
                                <TeacherIdCard teacher={teacher} />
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
                        {/* Left Section - Teacher Profile */}
                        <div className="md:w-1/3 flex flex-col gap-6">
                            <Card className="bg-white dark:bg-slate-900 overflow-hidden w-full">
                                <div className="relative h-32 bg-gradient-to-r from-blue-500 to-indigo-600">
                                    <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                                        <img
                                            key={teacher.profilePicture ?? 'avatar'}
                                            src={teacher.profilePicture ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.firstName + ' ' + teacher.lastName)}&background=random&size=128`}
                                            alt="Teacher Avatar"
                                            className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
                                        />
                                    </div>
                                </div>
                                <CardContent className="pt-20 pb-6">
                                    <div className="text-center space-y-4">
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-800">{teacher.firstName} {teacher.lastName}</h2>
                                            <p className="text-sm text-gray-500">Teacher since {new Date(teacher.hireDate).toLocaleDateString()}</p>
                                        </div>

                                        <div className="flex justify-center gap-2">
                                            <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">{teacher.employmentType}</span>
                                            <span className="px-3 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">{teacher.gender}</span>
                                        </div>

                                        <div className="space-y-2 pt-4 border-t">
                                            {teacher.email && (
                                                <div className="flex items-center justify-center gap-2">
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                    </svg>
                                                    <span className="text-gray-600">{teacher.email}</span>
                                                </div>
                                            )}
                                            {teacher.phone && (
                                                <div className="flex items-center justify-center gap-2">
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                    </svg>
                                                    <span className="text-gray-600">{teacher.phone}</span>
                                                </div>
                                            )}
                                            {teacher.address && (
                                                <div className="flex items-center justify-center gap-2">
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    <span className="text-gray-600">{teacher.address}</span>
                                                </div>
                                            )}
                                            {teacher.dateOfBirth && (
                                                <div className="flex items-center justify-center gap-2">
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                    <span className="text-gray-600">{new Date(teacher.dateOfBirth).toLocaleDateString()}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Additional Teacher Information Card */}
                            <Card className="bg-white mt-6">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
                                    <CardTitle className="text-md font-bold text-gray-800 flex items-center gap-2">
                                        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        Employment Details
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Employment Type:</span>
                                            <span className="font-medium">{teacher.employmentType}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Hire Date:</span>
                                            <span className="font-medium">{new Date(teacher.hireDate).toLocaleDateString()}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Years of Service:</span>
                                            <span className="font-medium">{new Date().getFullYear() - new Date(teacher.hireDate).getFullYear()}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Address Details */}
                            <Card className="bg-white mt-6">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
                                    <CardTitle className="text-md font-bold text-gray-800">Address Details</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600">Region:</span><span className="font-medium">{orNotProvided(teacher.addressRegion)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600">District:</span><span className="font-medium">{orNotProvided(teacher.addressDistrict)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600">Neighborhood:</span><span className="font-medium">{orNotProvided(teacher.addressNeighborhood)}</span></div>
                                </CardContent>
                            </Card>

                            {/* Clan Details */}
                            <Card className="bg-white mt-6">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
                                    <CardTitle className="text-md font-bold text-gray-800">Clan Details</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600">Clan:</span><span className="font-medium">{orNotProvided(teacher.clanName)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600">Sub-clan (Jufo):</span><span className="font-medium">{orNotProvided(teacher.clanSub)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600">Lineage (Laf):</span><span className="font-medium">{orNotProvided(teacher.clanLineage)}</span></div>
                                </CardContent>
                            </Card>

                            {/* Guarantor Information */}
                            <Card className="bg-white mt-6">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
                                    <CardTitle className="text-md font-bold text-gray-800">Guarantor Information</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600">Has Guarantor:</span><span className="font-medium">{teacher.hasGuarantor ? "Yes" : "No"}</span></div>
                                    {teacher.hasGuarantor && (
                                        <>
                                            <div className="flex justify-between"><span className="text-gray-600">Name:</span><span className="font-medium">{orNotProvided(teacher.guarantorName)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600">Phone:</span><span className="font-medium">{orNotProvided(teacher.guarantorPhone)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600">Relationship:</span><span className="font-medium">{orNotProvided(teacher.guarantorRelationship)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600">Address:</span><span className="font-medium">{orNotProvided(teacher.guarantorAddress)}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-600">ID Number:</span><span className="font-medium">{orNotProvided(teacher.guarantorIdNumber)}</span></div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Attachments */}
                            <Card className="bg-white mt-6">
                                <CardHeader className="bg-gradient-to-r from-indigo-50 to-indigo-100">
                                    <CardTitle className="text-md font-bold text-gray-800">Attachments</CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-2">
                                    <div className="flex justify-between"><span className="text-gray-600">Medical Certificate:</span><span className="font-medium">{teacher.medicalCertificateUrl ? <a href={teacher.medicalCertificateUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a> : "Not provided"}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600">Identity Doc Type:</span><span className="font-medium">{orNotProvided(teacher.identityDocType)}</span></div>
                                    <div className="flex justify-between"><span className="text-gray-600">Identity Document:</span><span className="font-medium">{teacher.identityDocUrl ? <a href={teacher.identityDocUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a> : "Not provided"}</span></div>
                                    {Array.isArray(teacher.otherAttachments) && teacher.otherAttachments.length > 0 && teacher.otherAttachments.map((att: { label?: string; url?: string }, i: number) => (
                                        <div key={i} className="flex justify-between"><span className="text-gray-600">{att?.label ?? "Attachment"}:</span><span className="font-medium">{att?.url ? <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View</a> : "Not provided"}</span></div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Section - Teacher Courses */}
                        <div className="flex flex-col md:w-2/3 gap-6">
                            {/* Courses Taught */}
                            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                                    <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                        Courses Taught
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {teacher.classroomSubject && teacher.classroomSubject.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Subject</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Subject Code</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Schedule</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {teacher.classroomSubject.map((course: any) => (
                                                        <tr key={course.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                            <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">{course.subject?.subjectName}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap">{course.subject?.subjectCode}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap">{course.classroom?.className}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-gray-500">{course.schedule || 'No schedule set'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <p className="mt-2 text-gray-600">No courses assigned yet.</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Exams Section */}
                            <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                                <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                                    <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                        </svg>
                                        Upcoming Exams
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {teacher.courses && teacher.courses.some((course: any) => course.exams && course.exams.length > 0) ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Exam Name</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Subject</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Class</th>
                                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {teacher.courses.flatMap((course: any) =>
                                                        course.exams ? course.exams.map((exam: any) => (
                                                            <tr key={exam.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                                <td className="px-4 py-3 whitespace-nowrap font-medium text-purple-600">{exam.examName}</td>
                                                                <td className="px-4 py-3 whitespace-nowrap">{course.subject?.subjectName}</td>
                                                                <td className="px-4 py-3 whitespace-nowrap">{course.classroom?.grade?.gradeName} {course.classroom?.className}</td>
                                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(exam.examDate).toLocaleDateString()}</td>
                                                            </tr>
                                                        )) : []
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <p className="mt-2 text-gray-600">No upcoming exams found.</p>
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

export default TeacherProfile;