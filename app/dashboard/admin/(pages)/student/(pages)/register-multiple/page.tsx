import React from 'react';
import MultiStudentRegisterForm from './_components/MultiStudentRegisterForm';

const RegisterMultipleStudentsPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Register Multiple Students</h1>
      <MultiStudentRegisterForm />
    </div>
  );
};

export default RegisterMultipleStudentsPage;