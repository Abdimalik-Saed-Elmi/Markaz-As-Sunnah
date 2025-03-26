// "use client"; // ✅ Ensure this is a client component

// import { useSession } from "next-auth/react";
// import { useRouter } from "next/navigation";
// import { useEffect } from "react";

// const withRole = (Component: React.FC, allowedRoles: string[]) => {
//   return (props: any) => {
//     const { data: session, status } = useSession();
//     const router = useRouter();

//     useEffect(() => {
//       console.log("Session Status:", status); // ✅ Debugging
//       console.log("User Session:", session); // ✅ Debugging

//       if (status === "loading") return;

//       if (!session?.user || !allowedRoles.includes(session.user.role)) {
//         console.warn(`Access denied: User role "${session?.user?.role}" is not in [${allowedRoles.join(", ")}]`);
//         router.push("/dashboard"); // Redirect unauthorized users
//       }
//     }, [session, status, router]);

//     if (status === "loading") return <div>Loading...</div>;

//     return <Component {...props} />;
//   };
// };

// export default withRole;
