import React from "react";
import UserRegisterForm from "./_components/UserForm";
import { checkUserAccess } from "@/lib/roleRedirect";

const AddUserPage =async () => {
  await checkUserAccess(["superAdmin"]); 
  return (
   <UserRegisterForm />
  );
};

export default AddUserPage;
