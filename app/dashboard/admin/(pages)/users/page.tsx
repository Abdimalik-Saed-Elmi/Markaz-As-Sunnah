import React from "react";
import List from "./_components/List";
import { checkUserAccess } from "@/lib/roleRedirect";

const UserPage = async () => {
  await checkUserAccess(["superAdmin"]); 

  return <List />;
};

export default UserPage;
