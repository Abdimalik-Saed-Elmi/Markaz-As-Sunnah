import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { API } from '@/lib/config';

interface Fee {
  id: string;
  term: string;
  amount: number;
  frequency: string;
  dueDate: string;
  status: string;
  paidDate?: string;
  paymentMethod?: string;
  description?: string;
}

interface StudentFeesTableProps {
  fees: Fee[];
  studentId: string;
}

const statusColor = (status: string) => {
  switch (status) {
    case 'PAID': return 'bg-green-100 text-green-700';
    case 'UNPAID': return 'bg-red-100 text-red-700';
    case 'PARTIAL': return 'bg-yellow-100 text-yellow-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

export default function StudentFeesTable({ fees, studentId }: StudentFeesTableProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [feeList, setFeeList] = useState(fees);

  const markAsPaid = async (feeId: string) => {
    setLoading(feeId);
    try {
      const res = await fetch(`${API}/admin/finance/fee/${feeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'PAID', paidDate: new Date().toISOString() }),
      });
      if (res.ok) {
        const updated = await res.json();
        setFeeList(feeList.map(f => f.id === feeId ? { ...f, ...updated } : f));
      }
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Fee Records</h3>
        <div className="text-sm font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
          {feeList.filter(f => f.status === 'PAID').length}/{feeList.length} Fees Paid
        </div>
      </div>
      
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Term</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Frequency</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Method</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {feeList.length === 0 && (
              <tr>
                <td colSpan={9} className="px-6 py-10 text-center text-gray-500">
                  <div className="flex flex-col items-center">
                    <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>No fees found</span>
                  </div>
                </td>
              </tr>
            )}
            {feeList.map(fee => (
              <tr key={fee.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">{fee.term}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">${fee.amount}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{fee.frequency}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                  {format(new Date(fee.dueDate), 'MMM dd, yyyy')}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <Badge className={`${statusColor(fee.status)}`}>{fee.status}</Badge>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                  {fee.paidDate ? format(new Date(fee.paidDate), 'MMM dd, yyyy') : '-'}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{fee.paymentMethod || '-'}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{fee.description || '-'}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm">
                  {fee.status !== 'PAID' ? (
                    <Button 
                      size="sm" 
                      disabled={loading === fee.id} 
                      onClick={() => markAsPaid(fee.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 transition-colors"
                    >
                      {loading === fee.id ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing
                        </span>
                      ) : (
                        'Mark as Paid'
                      )}
                    </Button>
                  ) : (
                    <span className="text-green-600 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Paid
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
} 