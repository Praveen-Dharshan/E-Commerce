import NavBar from "./NavBar";
import Footer from "./Footer";
import Login from "../Login";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Categeory from "../Categeory";
import Favourite from "../Favourite";
import Order from "../Order";
import Payment from "../Payment";
import CategoryProducts from "../Products/CategoryProducts";
import ViewProducts from "../Products/ViewProducts";
export default function Routing() {
  return (
    <>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/categeory" element={<Categeory />} />
          <Route path="/products/:categoryId" element={<CategoryProducts />} />
          <Route path="/product/:productId" element={<ViewProducts />} />
          <Route path="/favourite" element={<Favourite />} />
          <Route path="/order" element={<Order />} />
          <Route path="/payment" element={<Payment />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </>
  );
}
