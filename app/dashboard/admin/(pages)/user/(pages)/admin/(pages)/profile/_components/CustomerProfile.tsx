import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Voyage {
    departureTime: Date;
    tripClass: string;
}

interface Invoice {
    id: string;
    invoiceNumber: string;
    productName: string;
    totalAmount: number;
    description: string;
    type: string;
    voyage: Voyage;
}

interface Admin {
    name: string;
    id: string;
    email: string | null;
    phone: string;
    countryId: string | null;
    cityId: string | null;
    isShipper: boolean;
    isConsignee: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    receivedInvoices: Invoice[] | null;
    shippedInvoices: Invoice[] | null;
    countries: {
        name: string;
    } | null;
    cities: {
        name: string;
    } | null;
}

interface AdminProps {
    admin: Admin;
}

const AdminProfile = ({ admin } : {admin: any}) => {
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
                                {admin.isShipper && (
                                    <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">Shipper</span>
                                )}
                                {admin.isConsignee && (
                                    <span className="px-3 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">Consignee</span>
                                )}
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
                                {(admin.countries?.name || admin.cities?.name) && (
                                    <div className="flex items-center justify-center gap-2">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span className="text-gray-600">
                                            {[admin.cities?.name, admin.countries?.name].filter(Boolean).join(", ")}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Right Section */}
            <div className="flex flex-col md:w-2/3 gap-6">
                {/* Shipper Invoices */}
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                            Shipper Invoices
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {admin.shippedInvoices && admin.shippedInvoices.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            {["Invoice Number",  "Total Amount",  "Departure Time", "Trip Class"].map((header) => (
                                                <th key={header} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{header}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {admin.shippedInvoices.map((invoice: any) => (
                                            <tr key={invoice.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap font-medium text-blue-600">{invoice.invoiceNumber}</td>
                                                {/* <td className="px-4 py-3 whitespace-nowrap">{invoice.productName}</td> */}
                                                <td className="px-4 py-3 whitespace-nowrap font-semibold text-green-600">${invoice.totalAmount.toLocaleString()}</td>
                                                
                                                {/* <td className="px-4 py-3"><span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">{invoice.type}</span></td> */}
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(invoice.voyage.departureTime).toLocaleString()}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{invoice.voyage.tripClass}</td>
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
                                <p className="mt-2 text-gray-600">No shipper invoices found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Consignee Invoices */}
                <Card className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Consignee Invoices
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {admin.receivedInvoices && admin.receivedInvoices.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            {["Invoice Number",  "Total Amount",  "Departure Time", "Trip Class"].map((header) => (
                                                <th key={header} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{header}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {admin.receivedInvoices.map((invoice: any) => (
                                            <tr key={invoice.id} className="hover:bg-gray-50 transition-colors duration-200">
                                                <td className="px-4 py-3 whitespace-nowrap font-medium text-purple-600">{invoice.invoiceNumber}</td>
                                                {/* <td className="px-4 py-3 whitespace-nowrap">{invoice.productName}</td> */}
                                                <td className="px-4 py-3 whitespace-nowrap font-semibold text-green-600">${invoice.totalAmount.toLocaleString()}</td>
                                                {/* <td className="px-4 py-3">{invoice.description}</td> */}
                                                {/* <td className="px-4 py-3"><span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-800">{invoice.type}</span></td> */}
                                                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(invoice.voyage.departureTime).toLocaleString()}</td>
                                                <td className="px-4 py-3"><span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">{invoice.voyage.tripClass}</span></td>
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
                                <p className="mt-2 text-gray-600">No consignee invoices found.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminProfile;