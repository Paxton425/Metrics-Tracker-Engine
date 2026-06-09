import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/options";
import DashboardLayout from "./components/DashboardLayout"; // Import the client layout wrapper above

export default async function HomePage() {
  // Executes natively on your Node server container instance
  const session = await getServerSession(authOptions);

  // Render the client component dashboard seamlessly, injecting the token/profile data as props!
  return <DashboardLayout session={session} />;
}