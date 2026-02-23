import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface User {
    id: string;
    email: string;
    role: string;
    createdAt: string;
    updatedAt: string;
    emailVerified: string | null;
    image: string | null;
}

interface Admin {
    id: string;
    name: string;
    phone: string;
    email: string;
    createdAt: string;
    updatedAt: string;
    users?: User[];
}

const AdminProfile = ({ admin }: { admin: any }) => {
    const user = admin.users?.[0];
    return (
        <div className="flex flex-col md:flex-row gap-6 p-6 bg-gray-100 rounded-lg shadow-lg">
            {/* Left Section */}
            <div className="md:w-1/3">
                <Card className="bg-white overflow-hidden">
                    <div className="relative h-32 bg-gradient-to-r from-blue-500 to-purple-600">
                        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                            <img
                                src={`https://ui-avatars.com/api/?name=${admin.name}&background=random&size=128`}
                                alt="Admin Avatar"
                                className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
                            />
                        </div>
                    </div>
                    <CardContent className="pt-20 pb-6">
                        <div className="text-center space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{admin.name}</h2>
                                <p className="text-sm text-gray-500">Admin since {new Date(admin.createdAt).getFullYear()}</p>
                            </div>
                            
                            <div className="flex justify-center gap-2">
                                <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                    {user?.role ?? "—"}
                                </span>
                            </div>

                            <div className="space-y-2 pt-4 border-t">
                                {admin.email && (
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-gray-600">{admin.email}</span>
                                    </div>
                                )}
                                {admin.phone && (
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        <span className="text-gray-600">{admin.phone}</span>
                                    </div>
                                )}
                                <div className="flex items-center justify-center gap-2">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-gray-600">
                                        Joined: {new Date(admin.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Right Section */}
            <div className="flex flex-col md:w-2/3 gap-6">
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Account Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <p className="text-sm text-gray-500">User ID</p>
                                <p className="font-medium">{user?.id ?? "—"}</p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm text-gray-500">Admin ID</p>
                                <p className="font-medium">{admin.id}</p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm text-gray-500">Account Status</p>
                                <p className="font-medium">
                                    <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                        Active
                                    </span>
                                </p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm text-gray-500">Email Verified</p>
                                <p className="font-medium">
                                    <span className={`px-2 py-1 text-xs rounded-full ${user?.emailVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {user?.emailVerified ? 'Verified' : 'Not Verified'}
                                    </span>
                                </p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm text-gray-500">Last Updated</p>
                                <p className="font-medium">{user ? new Date(user.updatedAt).toLocaleString() : "—"}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminProfile;
