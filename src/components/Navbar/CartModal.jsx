"use client";
import { React, useEffect, useContext } from "react";
import { CloseButton, SafeImage } from "../Customization";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import {
  selectCartItems,
  increaseQuantity,
  decreaseQuantity,
  deleteCartItem,
  calculateTotalAmount,
  selectTotalAmountItems,
} from "@/src/redux/slices/cartSlice";
import { useRouter } from "next/navigation";
import { OrderContext } from "./cartContext";

export default function CartModal({ isCartOpen, closeCart }) {
  const dispatch = useDispatch();
  const cartItem = useSelector(selectCartItems);
  const totalAmountItems = useSelector(selectTotalAmountItems);
  const grandTotal = totalAmountItems;
  const { setOrderData } = useContext(OrderContext);
  const router = useRouter();
  const handleClick = () => {
    router.push("customercheckout");
  };

  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isCartOpen]);

  const handleDecrease = (itemId) => {
    dispatch(decreaseQuantity(itemId));
    dispatch(calculateTotalAmount());
  };

  const handleIncrease = (itemId) => {
    dispatch(increaseQuantity(itemId));
    dispatch(calculateTotalAmount());
  };

  const handleDelete = (itemId) => {
    dispatch(deleteCartItem(itemId));
    dispatch(calculateTotalAmount());
  };

  useEffect(() => {
    const updatedOrderData = cartItem.map((item) => ({
      itemId: item._id,
      quantity: item.quantity,
    }));
    setOrderData({ items: updatedOrderData });
  }, [cartItem]);

  return (
    <>
      {isCartOpen && (
        <div className="fixed flex justify-end top-0 left-0 w-full md:w-full h-full z-[1055] overflow-x-hidden overflow-y-hidden outline-none transition-opacity ease-in-out duration-300 delay-150 cart-animation">
          {/* Background Overlay */}
          <div
            className="absolute w-full h-full bg-[rgba(0,0,0,0.7)]"
            onClick={closeCart}
          />
          {/* <!-- Cart content --> */}
          <div className="absolute w-[20rem] h-full bg-white lg:rounded-l-2xl shadow ">
            {/* <!-- Cart header --> */}
            <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t ">
              <h3 className="text-xl font-semibold text-gray-900">Your Cart</h3>
              <div onClick={closeCart}>
                <CloseButton />
              </div>
            </div>
            {/* <!-- Cart Item Names with Price and description --> */}
            <div className="flex flex-col justify-between p-4 h-full">
              <div className="overflow-y-auto">
                {cartItem.map((item) => (
                  <div className="border-b mt-2 pr-2" key={item._id}>
                    <div className="flex justify-between">
                      <div className="flex space-x-3 items-center">
                        <div className="">
                          <SafeImage
                            src={item.imageUrl}
                            width={100}
                            height={100}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg"
                            priority
                          />
                        </div>
                        <div className="Flash Deal name font-semibold">
                          {item.name}
                        </div>
                      </div>
                      <div className="Price and add button">
                        <div className="Rs-899 font-light flex justify-end">
                          Rs. {item.price}
                        </div>
                        <div className="del and add button flex space-x-4 items-center m-1">
                          <div>
                            {item.quantity === 1 ? (
                              <button
                                type="button"
                                aria-label={`Remove ${item.name}`}
                                onClick={() => handleDelete(item._id)}
                                className="rounded-full bg-gray-100 p-[6px] cursor-pointer hover:bg-red-600 hover:text-white"
                              >
                                <TrashIcon />
                              </button>
                            ) : (
                              <button
                                type="button"
                                aria-label={`One less ${item.name}`}
                                onClick={() => handleDecrease(item._id)}
                                className="rounded-full bg-gray-100 p-[6px] cursor-pointer hover:bg-red-600 hover:text-white"
                              >
                                <MinusIcon />
                              </button>
                            )}
                          </div>

                          <div className="text-lg">{item.quantity}</div>
                          <div>
                            <div>
                              <button
                                type="button"
                                aria-label={`One more ${item.name}`}
                                onClick={() => handleIncrease(item._id)}
                                className="rounded-full bg-gray-100 p-[6px] cursor-pointer hover:bg-red-600 hover:text-white"
                              >
                                <PlusIcon />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="items name and desc price mb-8 mt-4 text-sm font-light">
                      <div className="">
                        <div className="flex justify-between">
                          <div className="name">+ Kabab Popper</div>
                          <div className="price">Rs. 200</div>
                        </div>
                        <div className="flex justify-between">
                          <div className="name">+ Arizona Cream</div>
                          <div className="price">-</div>
                        </div>
                        <div className="flex justify-between">
                          <div className="name">+ Coke</div>
                          <div className="price">-</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {cartItem.length === 0 ? (
                <div className="text-red-600 flex absolute font-extrabold text-2xl text-center items-center top-[45%] right-0 pr-14">
                  Your Cart is Empty
                </div>
              ) : (
                <div className="bottom-0 sticky pb-4 bg-white border-t-black">
                  <div className="total of items mt-5">
                    <div className="flex justify-between font-light">
                      <div>Total</div>
                      <div>Rs.{totalAmountItems}</div>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <div>Grand Total</div>
                      <div>Rs. {grandTotal}</div>
                    </div>
                  </div>

                  <div className="bg-red-700 cursor-pointer rounded-md">
                    <button
                      className=" cursor-pointer px-4 flex justify-center items-center bg-red-700 h-12 rounded-md flex-grow-1"
                      onClick={handleClick}
                    >
                      <div className="text-white pl-16 font-bold">Checkout</div>
                      <div className="absolute flex right-0 mr-6">
                        <Image
                          src="/assets/checkout.png"
                          alt=""
                          width={50}
                          height={50}
                          className="h-9 w-9 rounded-full bg-white "
                        />
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const iconProps = {
  "aria-hidden": true,
  width: 12,
  height: 12,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function TrashIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg {...iconProps}>
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
