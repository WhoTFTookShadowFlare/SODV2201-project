import { useEffect, useState } from "react"
import { useReservation } from "../context/ReservationContext";
import ReservationDisplay from "../components/reservation/ReservationDisplay";

export default function Reservation() {
	const [ reservations, setReservations ] = useState([]);

	const [ numMembers, setNumMembers ] = useState(1)
	const [ reservationDate, setDate ] = useState(new Date())
	const [ event, setEvent ] = useState("");

	const {
		postReservation, getReservations, onReservationsUpdated, updateReservations, cancelReservation,
		editReservationGuestCount, editReservationDate, editReservationEvent,
	 } = useReservation();

	const CompileAndPostReservation = async () => {
		postReservation(numMembers, reservationDate, event, () => {
			alert("Reservation posted");
			updateReservations();
		});
	}

	useEffect(() => {
		const func = async() => {
			setReservations(await getReservations());
		};
		func();
	}, [ onReservationsUpdated ]);

	return <>
		<input type="number" min={1} max={10} onChange={(evt) => {
			let newNumMembers = Number.parseInt(evt.target.value)
			if(newNumMembers < 1 || newNumMembers > 10) newNumMembers = Math.max(Math.min(10, newNumMembers), 1)
			evt.target.value = newNumMembers
			setNumMembers(newNumMembers)
		}} />
		<input type="datetime-local" onChange={(evt) => setDate(new Date(evt.target.value))} />
		<input type="text" onChange={(evt) => setEvent(evt.target.value)} />
		<button onClick={CompileAndPostReservation}>Make Reservation</button>

		{
			reservations.map((entry, idx) => {
				return <ReservationDisplay key={idx} canEdit={true} reservation={entry} onCancel={() => {
					cancelReservation(entry, () => {
						updateReservations();
					});
				}} onSave={(evt, numGuests, date) => {
					editReservationEvent(entry, evt, () => {
						editReservationGuestCount(entry, numGuests, () => {
							editReservationDate(entry, date, () => {
								updateReservations();
							});
						});
					});
					
				}}/>
			})
		}
	</>
}
