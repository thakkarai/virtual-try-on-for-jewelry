import earringGoldDrop from "@/assets/earring-gold-drop.png";
import earringSilverHoop from "@/assets/earring-silver-hoop.png";
import earringPearlStud from "@/assets/earring-pearl-stud.png";
import necklaceGoldPendant from "@/assets/necklace-gold-pendant.png";
import necklaceDiamondChoker from "@/assets/necklace-diamond-choker.png";
import necklaceSilverStar from "@/assets/necklace-silver-star.png";

export type JewelryType = "earring" | "necklace";

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  type: JewelryType;
  description: string;
}

export const products: Product[] = [
  {
    id: "1",
    name: "Gold Drop Earrings",
    price: 1250,
    image: earringGoldDrop,
    type: "earring",
    description: "Elegant gold drop earrings with diamond accents",
  },
  {
    id: "2",
    name: "Silver Hoop Earrings",
    price: 680,
    image: earringSilverHoop,
    type: "earring",
    description: "Classic silver hoop earrings with crystal details",
  },
  {
    id: "3",
    name: "Pearl Stud Earrings",
    price: 890,
    image: earringPearlStud,
    type: "earring",
    description: "Rose gold pearl stud earrings for timeless elegance",
  },
  {
    id: "4",
    name: "Emerald Pendant Necklace",
    price: 2450,
    image: necklaceGoldPendant,
    type: "necklace",
    description: "Gold pendant necklace with emerald gemstone",
  },
  {
    id: "5",
    name: "Diamond Choker",
    price: 4800,
    image: necklaceDiamondChoker,
    type: "necklace",
    description: "Platinum diamond choker necklace",
  },
  {
    id: "6",
    name: "Silver Star Necklace",
    price: 520,
    image: necklaceSilverStar,
    type: "necklace",
    description: "Delicate silver chain with star pendant",
  },
];
