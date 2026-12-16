import { useState } from "react"
import { useReservation } from "../context/ReservationContext";

export default function Reservation() {
	const [ name, setName ] = useState("")
	const [ numMembers, setNumMembers ] = useState(1)
	const [ reservationDate, setDate ] = useState(new Date())
	const [ event, setEvent ] = useState("");

	const {} = useReservation();

	const CompileAndPostReservation = () => {

	}

	return <>
		<input onChange={(evt) => { setName(evt.target.value) }} />
		<input type="number" min={1} max={10} onChange={(evt) => {
			let newNumMembers = Number.parseInt(evt.target.value)
			if(newNumMembers < 1 || newNumMembers > 10) newNumMembers = Math.max(Math.min(10, newNumMembers), 1)
			evt.target.value = newNumMembers
			setNumMembers(newNumMembers)
		}} />
		<input type="datetime-local" onChange={(evt) => setDate(new Date(evt.target.value))} />
		<input type="text" onChange={(evt) => setEvent(evt.target.value)} />
		<button onClick={CompileAndPostReservation}>Make Reservation</button>
	</>
}
