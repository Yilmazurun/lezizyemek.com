import { HomePageNavMenu } from "@/components/nav_menu";
import { useNavigate } from "react-router-dom";
import { CATEGORIES } from "@/constants/categories";

export default function HomeListeler(){
    const navigate = useNavigate();

    const handleCategoryClick = (category: string) => {
        navigate(`/homePage/tarifler?kategori=${encodeURIComponent(category)}`);
    };

    return(
    <>
        <div className="w-full flex justify-center">
            <HomePageNavMenu />
        </div>

        <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2 mb-5">
            {CATEGORIES.map((category) => (
                <div
                    key={category}
                    onClick={() => handleCategoryClick(category)}
                    className="flex flex-col overflow-hidden border border-gray-400 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
                >
                    <div className="w-full overflow-hidden">
                        <div className="aspect-[3/2] w-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200 rounded-md">
                            <div className="text-6xl">🍽️</div>
                        </div>
                    </div>

                    <div className="mt-3">
                        <div className="bg-blue-100 flex items-center justify-center border border-gray-400 rounded-lg py-3">
                            <span className="text-lg font-semibold text-gray-800">{category}</span>
                        </div>
                    </div>
                </div>
            ))}
            </div>
        </div>
    </>
    )
}