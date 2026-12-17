"use client";
import { React, useEffect, useState } from "react";
import { Item, Search } from "..";
import { useDispatch, useSelector } from "react-redux";
import { fetchItems } from "@/src/redux/actions/items/itemsAction";
import { Loader } from "../Customization";

export default function ItemList() {
  const dispatch = useDispatch();
  const [searchItem, setSearchItem] = useState("");
  const { items, loading, error } = useSelector((state) => state.items);
  const itemsArray = Array.isArray(items)
    ? items.filter((item) => item && typeof item === "object")
    : [];

  // search your favourite pizza
  const filteredItems = itemsArray.filter((itemSearch) => {
    const itemName = String(itemSearch.name ?? "").toLowerCase();
    return itemName.startsWith(searchItem.toLowerCase());
  });

  useEffect(() => {
    dispatch(fetchItems());
  }, [dispatch]);

  // Future Implementation
  const categories = [
    {
      name: "deserts",
      description: "ice cream",
      items: filteredItems,
    },
    {
      name: "fastfood",
      description: "spicy pizza",
      items: filteredItems,
    },
  ];

  return (
    <>
      <Search setSearchItem={setSearchItem} />
      <main className="flex flex-col items-center mb-36">
        <div className="max-w-5xl px-6">
          {/* pizza item cart selection */}
          {loading ? (
            <Loader />
          ) : error ? (
            <p role="alert" className="mt-7 text-center font-bold text-red-700">
              The menu could not be loaded. Please try again later.
            </p>
          ) : (
            <div className="grid place-items-center grid-cols-2 gap-3 md:gap-12 lg:grid-cols-3 lg:gap-14 lg:pb-48 max-w-full mt-7">
              {filteredItems.map((item) => (
                <Item item={item} key={item._id} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
