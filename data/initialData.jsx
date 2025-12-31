export const initialData = {
  id: "root",
  label: "Vitamins in Human Body",
  summary: "Essential nutrients required for various bodily functions",
  description:
    "Vitamins are primarily classified based on their solubility in fats or water, which dictates their absorption, storage, and excretion mechanisms in the body.",
  type: "root",
  children: [
    {
      id: "classification",
      label: "Vitamin Classification",
      summary: "Classification based on solubility",
      description:
        "Vitamins are classified into two main categories: fat-soluble and water-soluble vitamins.",
      type: "category",
      children: [
        {
          id: "fat-soluble",
          label: "Fat-Soluble Vitamins",
          summary: "Vitamins A, D, E, K",
          description:
            "Stored in fatty tissues and the liver. Can accumulate in the body and may cause toxicity if consumed in excess.",
          type: "subcategory",
        },
        {
          id: "water-soluble",
          label: "Water-Soluble Vitamins",
          summary: "Vitamins B, C",
          description:
            "Not stored in the body. Excess amounts are excreted through urine. Need regular replenishment.",
          type: "subcategory",
        },
      ],
    },
    {
      id: "roles",
      label: "Key Bodily Roles",
      summary: "Functions in metabolism and health",
      description:
        "Vitamins play crucial roles in energy production, immune function, blood clotting, and other vital processes.",
      type: "category",
    },
    {
      id: "sources",
      label: "Dietary Sources",
      summary: "Food sources of vitamins",
      description:
        "Vitamins can be obtained from various food sources including fruits, vegetables, dairy, meat, and fortified foods.",
      type: "category",
    },
    {
      id: "health",
      label: "Health Impact & Balance",
      summary: "Deficiency and toxicity effects",
      description:
        "Both deficiency and excess of vitamins can lead to health problems. Maintaining proper balance is essential.",
      type: "category",
    },
  ],
};
