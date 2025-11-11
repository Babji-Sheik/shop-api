import { ProductsSDK } from "./products.js";

(async () => {
  const items = await ProductsSDK.list();
  console.log(items);

  const created = await ProductsSDK.create({ name: "Sneakers", price: 129 });
  console.log(created);
})();
