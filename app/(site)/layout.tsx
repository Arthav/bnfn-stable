import { Navbar } from "@/components/navbar";

export default function SiteLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div id="top" className="relative flex min-h-screen flex-col">
            <Navbar />
            <main id="main-content" tabIndex={-1} className="w-full flex-grow overflow-x-clip">
                {children}
            </main>
        </div>
    );
}
