import { createRef, useEffect, useState } from "react";
import { useAdminReservation } from "../../../context/AdminReservationContext"
import ReservationDisplay from "../../reservation/ReservationDisplay";


export default function AdminReservation() {
	const { fetchReservations, forceDeleteReservation } = useAdminReservation();

	const [ reservations, setReservations ] = useState([]);
	const [ userID, setUserID ] = useState(NaN);

	const refInUserID = createRef();

	useEffect(() => {
		if(userID === null || isNaN(userID)) {
			setReservations([]);
			return;
		}
		const func = async () => {
			setReservations(await fetchReservations(userID));
		};
		func();
	}, [ userID ]);

	return <>
		<input ref={refInUserID} type="number" />
		<button onClick={() => {
			setUserID(Number(refInUserID.current.value));
		}}>Show reservations</button>
		{
			reservations.map((entry, idx) => <ReservationDisplay key={idx} reservation={entry} canEdit={false} onCancel={() => {
				forceDeleteReservation(userID, entry);
			}}/>)
		}
	</>
}