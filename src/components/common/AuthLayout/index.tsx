import { SidebarProvider, SidebarTrigger } from "@Components/index";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@Components/index";
import { Avatar, AvatarFallback, AvatarImage } from "@Components/index";
import { AppSidebar } from "@Components/HOC/AppSidebar";
// import { Container } from "@/components/common/container";

export default function Layout() {
  return (
    <>
      <SidebarProvider className="">
        <AppSidebar />
        <main className="min-w-0 flex-1">
          <div className="flex justify-between items-center p-4 border-b border-gray-200 sticky top-0 bg-background z-50">
            <SidebarTrigger className="" />

            <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center cursor-pointer gap-2">
                  <Avatar>
                    <AvatarImage
                    //   src={`${API_URL}/public/${user?.image}`}
                    //   alt="error Image"
                    //   className="object-cover aspect-square"
                    />
                    <AvatarFallback>
                      {/* 
                      {user?.name ? (
                        <span className="text-primary">
                          {user?.name.split(" ")[0][0]?.toUpperCase() || "U"}
                          {user?.name.split(" ")[1]?.[0]?.toUpperCase() || ""}
                        </span>
                      ) : (
                        "U"
                      )} */}
                        JD
                    </AvatarFallback>
                  </Avatar>

                  <section className="flex flex-col text-xs ">
                    <span className={`font-semibold text-left`}>
{/*                       
                      {user?.name}{" "}
                       */}
                       John Doe
                    </span>
                    <span className="text-left capitalize text-accent">
{/*                       
                      {" "}
                      {user?.role}
                       */}
                       Author
                    </span>
                  </section>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel className="capitalize">
{/*                     
                    {" "}
                    {user?.name || "setting"}{" "}
                     */}
                     John
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Link to={`/change-password`}>Change Password</Link>
                  </DropdownMenuItem>
                  {/* {user?.role === "admin" ||
                  user?.permissions.includes(PermissionOptions.ACTIVITY_LOGS_READ) ? ( */}
                    <DropdownMenuItem>
                      <Link to={`/activity-log`}>Activity Log</Link>
                    </DropdownMenuItem>
                  {/* ) : null} */}

                  <DropdownMenuItem
                    // onClick={logoutUser}
                    className={`w-full cursor-pointer`}
                  >
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          </div>
          {/* <Container className="p-4">
            <Outlet />
          </Container> */}
        </main>
      </SidebarProvider>
    </>
  );
}