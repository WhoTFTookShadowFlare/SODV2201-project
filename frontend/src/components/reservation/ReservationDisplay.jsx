import { createRef } from "react";
import { DBReservation } from "../../context/ReservationContext";


export default function ReservationDisplay({ reservation, onCancel, onSave }) {
	if(!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a DBReservation");
	if(typeof(onCancel) !== "function") throw new TypeError("onCancel must be a function");
	if(typeof(onSave) !== "function") throw new TypeError("onSave must be a function");

	const refInEvent = createRef();
	const refInNumGuests = createRef();
	const refInDate = createRef();

	const year = reservation.datetime.getFullYear();
	const month = String(reservation.datetime.getMonth() + 1).padStart(2, '0');
	const day = String(reservation.datetime.getDate()).padStart(2, '0');
	const hours = String(reservation.datetime.getHours()).padStart(2, '0');
	const minutes = String(reservation.datetime.getMinutes()).padStart(2, '0');

	return <li>
		<button onClick={onCancel}>X</button>
		<input ref={refInEvent} defaultValue={reservation.event} type="text"/>
		<input ref={refInNumGuests} defaultValue={reservation.numMembers} type="number" min={1} max={10}/>
		<input ref={refInDate} defaultValue={`${year}-${month}-${day}T${hours}:${minutes}`} type="datetime-local"/>
		<button onClick={() => onSave(
			refInEvent.current.value,
			Number(refInNumGuests.current.value),
			new Date(refInDate.current.value)
		)}>save</button>
	</li>
}