import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Mail, Phone, Calendar, MapPin, User, Shield, Landmark, CreditCard, Briefcase } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const FinancierProfile = ({ financier } : {financier: any}) => {
    console.log('financier profile', financier);
    return (
        <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-950 rounded-xl shadow-xl">
            {/* Left Section - Profile Card */}
            <div className="md:w-1/3">
                <Card className="bg-white dark:bg-gray-800 overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                    <div className="relative h-36 bg-gradient-to-r from-blue-500 to-indigo-600 overflow-hidden">
                        <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-white/20 to-transparent"></div>
                        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                            <div className="p-1 bg-white dark:bg-gray-800 rounded-full shadow-xl ring-4 ring-blue-100 dark:ring-blue-900">
                                <img
                                    src={`https://ui-avatars.com/api/?name=${financier.name}&background=0062ff&color=fff&size=128&bold=true`}
                                    alt={`${financier.name}'s Avatar`}
                                    className="w-32 h-32 rounded-full object-cover shadow-inner"
                                />
                            </div>
                        </div>
                    </div>
                    <CardContent className="pt-20 pb-6">
                        <div className="text-center space-y-4">
                            <div className="space-y-1">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{financier.name}</h2>
                                <p className="text-sm text-blue-600 dark:text-blue-400 flex items-center justify-center gap-1.5">
                                    <Landmark className="w-4 h-4" />
                                    <span>School Financial Officer</span>
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1.5 mt-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>Joined {format(new Date(financier.createdAt), 'MMMM yyyy')}</span>
                                </p>
                            </div>
                            
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700 px-3 py-1">
                                <Shield className="w-3 h-3 mr-1" /> Financial Department
                            </Badge>

                            <div className="space-y-3 pt-4 border-t dark:border-gray-700">
                                <div className="flex items-center justify-center gap-2 group hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300">
                                    <div className="p-2 rounded-full bg-blue-50 dark:bg-blue-900/30 group-hover:bg-blue-100 dark:group-hover:bg-blue-800/50 transition-colors">
                                        <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <span className="text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">{financier.email}</span>
                                </div>
                                <div className="flex items-center justify-center gap-2 group hover:text-green-600 dark:hover:text-green-400 transition-colors duration-300">
                                    <div className="p-2 rounded-full bg-green-50 dark:bg-green-900/30 group-hover:bg-green-100 dark:group-hover:bg-green-800/50 transition-colors">
                                        <Phone className="w-4 h-4 text-green-600 dark:text-green-400" />
                                    </div>
                                    <span className="text-gray-700 dark:text-gray-300 group-hover:text-green-600 dark:group-hover:text-green-400">{financier.phone}</span>
                                </div>
                                <div className="flex items-center justify-center gap-2 group hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-300">
                                    <div className="p-2 rounded-full bg-purple-50 dark:bg-purple-900/30 group-hover:bg-purple-100 dark:group-hover:bg-purple-800/50 transition-colors">
                                        <User className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <span className="text-gray-700 dark:text-gray-300 group-hover:text-purple-600 dark:group-hover:text-purple-400">
                                        {financier.user?.email || "No user account linked"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Right Section */}
            <div className="flex flex-col md:w-2/3 gap-6">
                {/* Financial Responsibilities */}
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
                        <CardTitle className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            Financial Responsibilities
                        </CardTitle>
                        <CardDescription>
                            Key financial duties and access permissions
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { title: "Fee Management", description: "Create and manage student fees", icon: <CreditCard className="w-5 h-5" /> },
                                { title: "Invoice Processing", description: "Generate and track invoices", icon: <Briefcase className="w-5 h-5" /> },
                                { title: "Payment Collection", description: "Record and verify payments", icon: <Landmark className="w-5 h-5" /> },
                                { title: "Discount Administration", description: "Apply and manage student discounts", icon: <Shield className="w-5 h-5" /> }
                            ].map((item, index) => (
                                <div key={index} className="flex items-start p-3 rounded-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                                    <div className="mr-3 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400">
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-800 dark:text-white">{item.title}</h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Financial Activities */}
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
                        <CardTitle className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Recent Activities
                        </CardTitle>
                        <CardDescription>
                            Latest financial transactions and activities
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* This would typically be populated with actual financial activity data */}
                        <div className="text-center py-8">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p className="mt-2 text-gray-600 dark:text-gray-400">No recent activities to display.</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">Financial activities will appear here as they occur.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default FinancierProfile;