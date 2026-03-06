import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

type LinkItem = { title: string; to: string };
type Section = { title: string; links: LinkItem[] };

export default function Footer() {
	const [menu, setMenu] = useState<Section[] | null>(null);

	useEffect(() => {
		let mounted = true;
		fetch("http://localhost:3000/api/footer")
			.then((r) => r.json())
			.then((data) => {
				if (!mounted) return;
				if (data && data.menu) setMenu(data.menu);
			})
			.catch(() => {
				// fallback to previous static menu if backend not available
				if (!mounted) return;
				setMenu([
					{
						title: "Ana Sayfalar",
						links: [
							{ title: "Ana Sayfa", to: "/homePage" },
							{ title: "Tarifler", to: "/homePage/tarifler" },
							{ title: "Listeler", to: "/homePage/listeler" },
						],
					},
					{
						title: "Tarifler",
						links: [
							{ title: "Tarif Oluştur", to: "/tarif-olustur" },
							{ title: "Favorilerim", to: "/favoriler" },
						],
					},
					{
						title: "Hesap",
						links: [
							{ title: "Profil", to: "/profile" },
							{ title: "Giriş Yap", to: "/login" },
							{ title: "Kayıt Ol", to: "/register" },
						],
					},
					{
						title: "Bilgi",
						links: [
							{ title: "Hakkında", to: "/about" },
							{ title: "Destek", to: "/support" },
						],
					},
				]);
			});

		return () => {
			mounted = false;
		};
	}, []);

	const sections = menu || [];

	return (
		<footer className="w-full bg-gray-900 text-gray-300 py-8 mt-10 bottom-0">
			<div className="max-w-6xl mx-auto px-4">
				<div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
					{sections.map((sec) => (
						<div key={sec.title}>
							<h3 className="text-white font-semibold mb-3 text-sm">{sec.title}</h3>
							<ul className="space-y-2 text-sm">
								{sec.links.map((ln) => (
									<li key={ln.to}>
										<Link to={ln.to} className="hover:text-white transition-colors">
											{ln.title}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>

				<div className="border-t border-gray-700 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
					<p className="text-sm">© {new Date().getFullYear()} LezizYemek. Tüm hakları saklıdır.</p>
					<div className="flex gap-4 text-sm"></div>
				</div>
			</div>
		</footer>
	);
}
