import { createRef, useReducer, useState } from "react"
import { getFutureReservations, getReservations, getReservationsByDate, removeReservation } from "../../../../DB"

export default function AdminReservation() {
	const [reservations, _setReservations] = useState(getReservations())
	let [dateFilter, setDateFilter] = useReducer((prev, value) => {
		if (value === null) {
			_setReservations(getFutureReservations())
			return null
		}

		if (!(value instanceof Date)) throw new TypeError("value for setDateFilter must be a Date or null")

		_setReservations(getReservationsByDate(value))
		return value
	}, null)

	const refInDateFilter = createRef()

	return <>
		<div>
			<input type="date" onChange={(evt) => {
				const raw = evt.target.valueAsDate
				const date = new Date(raw.getFullYear(), raw.getMonth(), raw.getDate())
				setDateFilter(date)
			}} ref={refInDateFilter} />
			{/* <input id="showHistorical" type="checkbox" onChange={(evt) => {
				setShowingHistorical(evt.target.checked)
			}} /><label for="showHistorical">Show Historical</label> */}
			<button onClick={() => {
				refInDateFilter.current.value = ""
				setDateFilter(null)
			}}>Reset filter</button>
		</div>
		<ul>
			{
				reservations.map((value, idx) => {
					return <li key={idx}>
						{!value.isHistorical && <button onClick={() => {
							removeReservation(value.id)
							setDateFilter(dateFilter)
						}}>X</button>}
						{value.name}, {value.numMembers} ({value.datetime.toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric"})})
					</li>
				})
			}
		</ul>
	</>
}
