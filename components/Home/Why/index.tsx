import SectionTitle from "@/components/Common/SectionTitle";
import SingleWhy from "./SingleWhy";
import whyData from "./whyData";

const Why = () => {
    return (
        <section
            id="why"
            className="py-16 md:py-20 lg:py-28 flex flex-col items-center"
        >
            <div className="container text-center">
                <SectionTitle
                    title="Por que escolher o Gestfinfam?"
                    paragraph=""
                    center
                />

                <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-4 justify-items-center">
                    {whyData.map((why) => (
                        <SingleWhy key={why.id} why={why} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Why;
