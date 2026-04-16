import {
    ChevronRight,
    Home,
} from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@Components/index";
import { Link } from "react-router-dom";
import React, { useCallback, useMemo } from "react";


interface ItemsType {
    title: string;
    url: string;
    icon: React.ComponentType<any>;
    dropdown?: {
        title: string;
        url: string;
        icon: React.ComponentType<any>;
        notify?: number;
    }[];
    notify?: number;
    permissions?: string[];
}

export function AppSidebar() {
    // const pathname = useLocation().pathname;

    const [openDropdowns, setOpenDropdowns] = React.useState<boolean[]>([]);

    const handleDropdownToggle = useCallback((idx: number) => {
        setOpenDropdowns((prev) => {
            const newState = [...prev];
            newState[idx] = !newState[idx];
            return newState;
        });
    }, []);

    // Memoized menu items
    const items: ItemsType[] = useMemo(
        () => [
            {
                title: "Dashboard",
                url: "/",
                icon: Home,
            },


            // bato accelerator
            //   ...(hasPermission(permissions, PermissionOptions.BATO_ACCELERATOR_READ)
            //     ? [
            //         {
            //           title: "Bato Accelerator",
            //           url: "/bato-accelerator",
            //           icon: ChartNoAxesGantt,
            //           dropdown: [
            //             {
            //               title: "Basic Settings",
            //               url: "/bato-accelerator-basic-settings",
            //               icon: Dot,
            //             },
            //             {
            //               title: "Forms",
            //               url: "/bato-accelerator-forms",
            //               icon: Dot,
            //             },
            //             {
            //               title: "Applications",
            //               url: "/bato-accelerator-applications",
            //               icon: Dot,
            //             },
            //           ],
            //         },
            //       ]
            //     : []),

        ],
        [],
    );

    return (
        <Sidebar className="h-screen">
            <SidebarContent className="sidebar-content">
                <SidebarGroup>
                    <SidebarGroupLabel
                        className="p-4 flex items-center h-28 
           justify-center sticky top-2 bg-sidebar z-20 border-b border-white/10"
                    >
                        hello
                    </SidebarGroupLabel>
                    <SidebarGroupContent className="flex flex-col gap-2 ">
                        <SidebarMenu>
                            {items?.map((item: ItemsType, idx: number) => (
                                <SidebarMenuItem key={item.title} className="">
                                    {item.dropdown ? (
                                        <>
                                            <SidebarMenuButton
                                                onClick={() => handleDropdownToggle(idx)}
                                                // className={`${item.dropdown.some((subItem) =>
                                                //     pathname.includes(subItem.url),
                                                // ) && !openDropdowns[idx]
                                                //     ? "bg-secondary text-primary rounded-sm"
                                                //     : "text-secondary"
                                                //     } `}
                                            >
                                                <item.icon className="h-5 w-5 mr-2" />
                                                {item.title}
                                                {item?.dropdown?.some(
                                                    (subItem) => subItem.notify && subItem.notify > 0,
                                                ) && !openDropdowns[idx] ? (
                                                    <span
                                                        className="text-secondary bg-accent  rounded-sm w-2 h-2
                              "
                                                    ></span>
                                                ) : (
                                                    " "
                                                )}
                                                <ChevronRight
                                                    className={`h-5 w-5 ml-auto transition-transform ${openDropdowns[idx] ? "rotate-90" : ""
                                                        }`}
                                                />
                                            </SidebarMenuButton>
                                            {openDropdowns[idx] && (
                                                <SidebarMenu className="mt-2 ">
                                                    {item.dropdown.map((subItem: any) => (
                                                        <SidebarMenuItem
                                                            key={subItem.title}
                                                            // className={`ml-6 ${pathname.includes(subItem.url)
                                                            //     ? "bg-secondary text-primary rounded-sm"
                                                            //     : "text-secondary"
                                                            //     }`}
                                                        >
                                                            <Link to={subItem.url}>
                                                                <SidebarMenuButton className="hover:bg-secondary hover:text-primary flex justify-between ">
                                                                    <span className="flex items-center">
                                                                        <subItem.icon className="h-5 w-5 mr-2" />
                                                                        {subItem.title}
                                                                    </span>
                                                                    {subItem?.notify && subItem.notify > 0 ? (
                                                                        <span
                                                                            className={`text-secondary bg-accent px-1 min-w-4 text-center rounded-sm `}
                                                                        >
                                                                            {subItem.notify}
                                                                        </span>
                                                                    ) : null}
                                                                </SidebarMenuButton>
                                                            </Link>
                                                        </SidebarMenuItem>
                                                    ))}
                                                </SidebarMenu>
                                            )}
                                        </>
                                    ) : (
                                        <Link to={item.url} key={idx}>
                                            <SidebarMenuButton
                        //                         className={` hover:bg-secondary text-secondary hover:text-primary flex justify-between
                        // ${pathname.includes(item.url) && idx !== 0
                        //                                 ? "bg-secondary text-primary"
                        //                                 : ""
                        //                             }
                        // ${pathname === item.url && idx === 0
                        //                                 ? "bg-secondary text-primary"
                        //                                 : ""
                        //                             }
                        // `}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <item.icon className="h-4 w-4 mr-2" />
                                                    {item.title}
                                                </span>
                                                {item?.notify && item.notify > 0 ? (
                                                    <span
                                                        className={`text-secondary bg-accent px-1 min-w-4 text-center rounded-sm `}
                                                    >
                                                        {item.notify}
                                                    </span>
                                                ) : null}
                                            </SidebarMenuButton>
                                        </Link>
                                    )}
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}