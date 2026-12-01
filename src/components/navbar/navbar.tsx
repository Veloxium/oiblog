"use client";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { ModeToggle } from "../dropdowntheme/dropdowntheme";
import NavigationUser from "../navigationuser/navigationuser";
import { Button } from "../ui/button";
import styles from "./navbar.module.css";

export const kategori: { title: string; href: string }[] = [
  {
    title: "Teknologi",
    href: "/?page=1&cat=teknologi",
  },
  {
    title: "Politik",
    href: "/?page=1&cat=politik",
  },
  {
    title: "Fashion",
    href: "/?page=1&cat=fashion",
  },
  {
    title: "Kesehatan dan Kebugaran",
    href: "/?page=1&cat=kesehatandankebugaran",
  },
  {
    title: "Wisata dan Kuliner",
    href: "/?page=1&cat=wisatadankuliner",
  },
  {
    title: "Seni dan Hiburan",
    href: "/?page=1&cat=senidanhiburan",
  },
  {
    title: "Pendidikan",
    href: "/?page=1&cat=pendidikan",
  },
  {
    title: "Lingkungan",
    href: "/?page=1&cat=lingkungan",
  },
];

function Navbar() {
  const { status, data } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [topik, setTopik] = React.useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full bg-white dark:bg-zinc-950">
      <nav className="mx-auto flex w-full max-w-screen-xl items-center justify-between px-4 pb-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex gap-2 items-center">
          {pathname !== "/login" && (
            <Button
              size={"icon"}
              variant={"outline"}
              className="md:hidden"
              onClick={() => {
                setOpen(!open);
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </Button>
          )}
          <Link href={"/"} className={styles.title}>
            OiBlog
          </Link>
        </div>
        {pathname !== "/login" && (
          <div className="hidden md:flex">
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <Link href="/" legacyBehavior passHref>
                    <NavigationMenuLink
                      className={navigationMenuTriggerStyle()}
                    >
                      Home
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Topik</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                      {kategori.map((item) => (
                        <ListItem
                          key={item.title}
                          title={item.title}
                          href={item.href}
                        ></ListItem>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <Link href="/buat" legacyBehavior passHref>
                    <NavigationMenuLink
                      className={navigationMenuTriggerStyle()}
                    >
                      Buat Blog
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                {status === "authenticated" && (
                  <NavigationMenuItem>
                    <Link href="/blogku" legacyBehavior passHref>
                      <NavigationMenuLink
                        className={navigationMenuTriggerStyle()}
                      >
                        Blog Ku
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                )}
                <NavigationMenuItem>
                  <Link href="/tentang" legacyBehavior passHref>
                    <NavigationMenuLink
                      className={navigationMenuTriggerStyle()}
                    >
                      Tentang Kami
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                {
                  data?.user?.role === "admin" && (
                    <NavigationMenuItem>
                      <Link href="/admin-dashboard" legacyBehavior passHref>
                        <NavigationMenuLink
                          className={navigationMenuTriggerStyle() }
                        >
                          <span className="text-blue-500 font-semibold">
                            Admin Dashboard
                          </span>
                        </NavigationMenuLink>
                      </Link>
                    </NavigationMenuItem>
                  )
                }
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        )}
        <div className="flex gap-4">
          <ModeToggle />
          <NavigationUser />
        </div>
      </nav>
      {open && (
        <div className="fixed min-h-full w-full bg-white dark:bg-zinc-950 z-40">
          <div className="mx-auto max-w-screen-xl px-4 pb-10 pt-2 sm:px-6 lg:px-8">
            <NavigationMenu className="flex w-full max-w-none flex-col gap-4 pb-10">
              <Link href={"/"} className="w-full">
                <Button
                  variant={"secondary"}
                  className="w-full h-14"
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  Home
                </Button>
              </Link>
              <Button
                variant={"secondary"}
                className="w-full h-14 flex gap-2 items-center"
                onClick={() => {
                  setTopik(!topik);
                }}
              >
                <h5>Topik</h5>
                {topik ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m4.5 15.75 7.5-7.5 7.5 7.5"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m19.5 8.25-7.5 7.5-7.5-7.5"
                    />
                  </svg>
                )}
              </Button>
              {topik && (
                <ul className="grid gap-3 p-4 w-full md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                  {kategori.map((item) => (
                    <ListItem
                      key={item.title}
                      title={item.title}
                      href={item.href}
                      onClick={() => {
                        setTopik(false);
                        setOpen(false);
                      }}
                    ></ListItem>
                  ))}
                </ul>
              )}
              <Link href={"/buat"} className="w-full">
                <Button
                  variant={"secondary"}
                  className="w-full h-14"
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  Buat Blog
                </Button>
              </Link>
              {status === "authenticated" && (
                <Link href={"/blogku"} className="w-full">
                  <Button
                    variant={"secondary"}
                    className="w-full h-14"
                    onClick={() => {
                      setOpen(false);
                    }}
                  >
                    Blog Ku
                  </Button>
                </Link>
              )}
              <Link href={"/tentang"} className="w-full">
                <Button
                  variant={"secondary"}
                  className="w-full h-14"
                  onClick={() => {
                    setOpen(false);
                  }}
                >
                  Tentang Kami
                </Button>
              </Link>
            </NavigationMenu>
          </div>
        </div>
      )}
    </header>
  );
}

const ListItem = React.forwardRef<
  React.ElementRef<typeof Link>,
  React.ComponentPropsWithoutRef<typeof Link>
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";

export default Navbar;
