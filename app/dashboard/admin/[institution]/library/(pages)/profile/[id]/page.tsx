import React from "react";
import BookProfile from "./_components/BookProfile";

const Profile = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <BookProfile id={id} />;
};

export default Profile; 