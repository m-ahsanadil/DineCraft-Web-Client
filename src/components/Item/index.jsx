"use client";
import { React, useState } from "react";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, selectCartItems } from "@/src/redux/slices/cartSlice";
import ResponseMessage from "../Customization/responseMessage";
import SafeImage from "../Customization/SafeImage";

export default function Item({ item }) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const [showItemAdded, setShowItemAdded] = useState(false);

  const handleAddToCart = (item) => {
    dispatch(addToCart(item));
  };

  const handleShowMessage = () => {
    setShowItemAdded(true);
    setTimeout(() => {
      setShowItemAdded(false);
    }, 2000);
  };

  return (
    <>
      <article
        key={item.id}
        className="relative flex flex-col item-start bg-gray-100 rounded-t-3xl rounded-b-2xl max-w-sm h-full w-full"
      >
        <div className="relative aspect-square rounded-3xl lg:rounded-3xl">
          <SafeImage
            fill
            src={item.imageUrl}
            alt={item.name}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="rounded-3xl"
          />
        </div>
        <div className="flex-grow flex flex-col justify-between gap-4 text-xs md:text-base w-full md:w-full lg:w-full z-0 pb-3 px-2 lg:px-4">
          <div className="mt-4 md:mt-4">
            <h3 className="font-extrabold text-sm md:text-lg lg:text-lg lg:pt-2">
              {item.name}
            </h3>
            <p className="desc-pizza text-gray-500 mt-1 text-xs lg:text-sm lg:mt-1 text-ellipsis line-clamp-2">
              {item.description}
            </p>
          </div>

          <div className="font-extrabold">
            <p className="ml-1 mb-1 text-xs md:text-lg text-black">Rs.{item.price}</p>
            <button
              type="button"
              className="addcart w-full cursor-pointer flex justify-center items-center mx-auto bg-red-600 rounded-md py-1 lg:py-2"
              onClick={() => {
                handleAddToCart(item);
                handleShowMessage();
              }}
            >
              <div className="relative  h-4 w-4 mr-1 md:w-5 md:h-5 lg:w-6">
                <Image
                  src="/assets/cart.png"
                  alt=""
                  layout="fill"
                  sizes="(max-width: 768px) 100vw, 100vw"
                  className=""
                />
              </div>
              <span className="text-white">Add to Cart</span>
            </button>
          </div>
        </div>
      </article>
      <>
        {showItemAdded && cartItems.length > 0 && (
          <ResponseMessage message="Item added to Cart" />
        )}
      </>
    </>
  );
}
