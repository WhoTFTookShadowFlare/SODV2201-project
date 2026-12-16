import { createContext, useContext, useReducer, useState } from "react";
import { MenuItem } from "./MenuContext";
import API_URL from "../API_URL";
import { useAccount } from "./AccountContext";

const CONTEXT = createContext(null);

export default function CartContents({ children }) {
	const { accountToken } = useAccount();

	const [ onCartUpdate, updateCart ] = useReducer(x => x + 1, 0);

	const createOrder = async () => {
		return await fetch(
			`${API_URL}/order`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken
				})
			}
		).then(res => {
			return res.json();
		}).then(data => {
			return data.orderID;
		})
	};

	const cancelOrder = async (id, callbackCB) => {
		if(typeof(id) !== "number" || !Number.isInteger(id)) throw new TypeError("id must be a integer");
		if(typeof(callbackCB) !== "function") throw new TypeError("callbackCB must be a function");
		
		return await fetch(
			`${API_URL}/order`,
			{
				method: "DELETE",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					orderID: id
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB)
	};

	const getOrderContents = async(id) => {
		if(typeof(id) !== "number" || !Number.isInteger(id)) throw new TypeError("id must be a integer");
		
		return await fetch(
			`${API_URL}/order`,
			{
				method: "QUERY",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					orderID: id
				})
			}
		).then(res => {
			return res.json();
		}).then(data => {
			return data.items.map(entry => {
				console.log(entry);
				return {
					count: entry.Count,
					item: new MenuItem(Number(entry.ID), entry.Name, Number(entry.Price))
				}
			});
		})
	};

	const addItemToCart = async(orderID, itemID, callbackCB) => {
		if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be a integer");
		if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be a integer");

		if(typeof(callbackCB) !== "function") throw new TypeError("callbackCB must be a function");
		
		return await fetch(
			`${API_URL}/order/addItem`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					orderID: orderID,
					itemID: itemID,
					count: 1
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB)
	}

	const removeItemFromCart = async(orderID, itemID, callbackCB) => {
		if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be a integer");
		if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be a integer");

		if(typeof(callbackCB) !== "function") throw new TypeError("callbackCB must be a function");
		
		return await fetch(
			`${API_URL}/order/rmItem`,
			{
				method: "DELETE",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					orderID: orderID,
					itemID: itemID
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB)
	};

	const changeItemCount = async(orderID, itemID, count) => {
		if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be a integer");
		if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be a integer");
		if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be a integer");
		
		return await fetch(
			`${API_URL}/order/editItem`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					orderID: orderID,
					itemID: itemID,
					count: count
				})
			}
		).then(res => {
			return res.json();
		})
	};

	const postOrder = async (orderID, forPickup, callbackCB) => {
		if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be a integer");
		if(typeof(forPickup) !== "boolean") throw new TypeError("forPickup must be a bool");
		if(typeof(callbackCB) !== "function") throw new TypeError("callbackCB must be a function");
		fetch(
			`${API_URL}/order/${forPickup ? "pickup" : "delivery"}`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					orderID: orderID
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB);
	};

	return <CONTEXT.Provider value={{
		createOrder, cancelOrder, getOrderContents, addItemToCart,
		removeItemFromCart, changeItemCount, postOrder,
		onCartUpdate, updateCart 
	}}>
		{children}
	</CONTEXT.Provider>
}

export function useCart() {
	return useContext(CONTEXT);
}
