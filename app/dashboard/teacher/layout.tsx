import React from 'react';
import Layout from '@/app/dashboard/_components/Layout';

const TeacherLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <Layout>
            {children}
        </Layout>
    );
};

export default TeacherLayout;
