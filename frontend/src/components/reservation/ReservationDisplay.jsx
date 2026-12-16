import { DBReservation } from "../../context/ReservationContext";


export default function ReservationDisplay({ reservation, onCancel }) {
	if(!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a DBReservation");
	if(typeof(onCancel) !== "function") throw new TypeError("onCancel must be a function");

	return <li>
		<button onClick={onCancel}>X</button>
		{reservation.event} {reservation.numMembers} {reservation.datetime.toLocaleString("en-US")}
	</li>
}