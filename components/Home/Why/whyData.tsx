import { Monitor, Shield, Users, Smile } from "lucide-react";
import { WhyType } from "@/types/why";

const whyData: WhyType[] = [
    {
        id: 1,
        icon: Monitor,
        title: "Transparência Total",
        paragraph: "Cada gasto e limite visível para todos os membros autorizados.",
    },
    {
        id: 2,
        icon: Shield,
        title: "Segurança reforçada",
        paragraph: "Suas finanças protegidas com tecnologia confiável.",
    },
    {
        id: 3,
        icon: Users,
        title: "Controle para toda a família",
        paragraph: "Configure limites de gastos, autorizações e categorias de forma simples.",
    },
    {
        id: 4,
        icon: Smile,
        title: "Tranquilidade e harmonia",
        paragraph: "Evite conflitos com decisões financeiras claras e justas.",
    },
];

export default whyData;
