import { createContext, useContext } from "react";
import { useAccount } from "./AccountContext";
import API_URL from "../API_URL";
import { DBReservation } from "./ReservationContext";

const CONTEXT = createContext(null);

export default function AdminReservationContext({ children }) {
	const { accountToken } = useAccount();

	const fetchReservations = async (userID) => {
		return await fetch(
			`${API_URL}/reservation/force`,
			{
				method: "QUERY",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					userID
				})
			}
		).then(res => {
			return res.json();
		}).then(data => {
			return data.reservations.map(entry => {
				const dateParts = entry.DateTime.split("-");
				const jsDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2].substr(0, 2));
				return new DBReservation("", Number(entry.NumGuests), jsDate, entry.Event);
			});
		});
	};

	const forceDeleteReservation = async (ownerID, reservation, callbackCB) => {
		return await fetch(
			`${API_URL}/reservation/force`,
			{
				method: "DELETE",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					userID: ownerID,
					DateTime: reservation.datetime.toString()
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB);
	};

	return <CONTEXT.Provider value={{
		fetchReservations, forceDeleteReservation
	}}>
		{children}
	</CONTEXT.Provider>
}


export function useAdminReservation() {
	return useContext(CONTEXT);
}
