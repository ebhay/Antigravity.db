"use client";
import { useMediaQuery } from "@/hooks/use-media-query";
import ThemeSwitch from "@/lib/theme-switch";
import { cn } from "@/lib/utils";
import { AlignJustify, X, Database, Component, Layout, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Drawer } from "vaul";

export function XIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            role="img"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <title>X</title>
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
    );
}

export default function HomeHeader() {
    const [localTheme, setLocalTheme] = useState<"light" | "dark">("dark");
    const isMobile = useMediaQuery("(max-width: 992px)");
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    const navItems = [
        { href: "/blocks", label: "Blocks", icon: Component },
        { href: "/templates", label: "Templates", icon: Layout },
        { href: "/pricing", label: "Pricing", icon: Wallet },
    ];

    return (
        <header className="fixed top-6 left-1/2 -translate-x-1/2 z-[101] w-[calc(100%-32px)] max-w-6xl transition-all duration-500">
            <div className="mx-auto flex h-16 items-center justify-between px-6 p-2 bg-black/40 border border-white/10 backdrop-blur-xl rounded-2xl shadow-2xl">
                <Link href="/" className="flex items-center gap-2.5 group">
                    <div className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-white/10 bg-white shadow-sm transition-transform group-hover:scale-105">
                        <Database className="h-4 w-4 text-black" strokeWidth={3} />
                    </div>
                    <span className="text-[16px] font-bold tracking-tight text-white">
                        Antigravity<span className="text-white/50">.db</span>
                    </span>
                </Link>

                {!isMobile && (
                    <nav className="flex items-center gap-1.5 font-medium">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "cursor-pointer px-4 py-2 text-[14px] text-white/70 hover:text-white rounded-full transition-all duration-200 flex items-center gap-2",
                                    pathname === item.href && "bg-white/10 text-white"
                                )}
                            >
                                <item.icon size={16} />
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>
                )}

                <nav className="flex items-center gap-3">
                    <a
                        href="https://twitter.com/whnaymur_dev"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 w-9 border border-white/10 rounded-full items-center justify-center hover:bg-white/5 transition-colors"
                    >
                        <XIcon className="h-4 w-4 fill-white" />
                    </a>
                    <ThemeSwitch
                        localTheme={localTheme}
                        setLocalTheme={setLocalTheme}
                        className="border h-9 w-9 flex items-center justify-center rounded-full border-white/10 text-white hover:bg-white/5 transition-colors"
                    />
                    <Link
                        href="/dashboard"
                        className="bg-[#334cec] hover:bg-[#2a3eb8] text-white text-[13px] font-bold h-9 items-center flex justify-center px-5 rounded-full shadow-[0_4px_14px_rgba(51,76,236,0.4)] transition-all"
                    >
                        Open App
                    </Link>

                    {isMobile && (
                        <button
                            onClick={() => setIsOpen(true)}
                            className="h-9 w-9 flex items-center justify-center rounded-full bg-white/10 text-white"
                        >
                            <AlignJustify size={20} />
                        </button>
                    )}
                </nav>
            </div>

            {isMobile && (
                <Drawer.Root direction="left" open={isOpen} onOpenChange={setIsOpen}>
                    <Drawer.Portal>
                        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-[200] backdrop-blur-sm" />
                        <Drawer.Content className="fixed left-4 top-4 bottom-4 z-[201] w-72 flex bg-zinc-950 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                            <div className="flex flex-col w-full p-6">
                                <div className="flex justify-between items-center mb-8">
                                    <span className="text-xl font-bold">Menu</span>
                                    <button onClick={() => setIsOpen(false)} className="h-8 w-8 flex items-center justify-center rounded-full bg-white/5">
                                        <X size={20} />
                                    </button>
                                </div>
                                <div className="flex flex-col gap-2">
                                    {navItems.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setIsOpen(false)}
                                            className={cn(
                                                "flex items-center gap-3 p-4 rounded-2xl transition-all",
                                                pathname === item.href ? "bg-[#334cec] text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                                            )}
                                        >
                                            <item.icon size={20} />
                                            <span className="font-semibold">{item.label}</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </Drawer.Content>
                    </Drawer.Portal>
                </Drawer.Root>
            )}
        </header>
    );
}
