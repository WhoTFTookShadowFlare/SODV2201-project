
export function postReservation(reservation) {
	if(!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a Reservation")
	if(reservation.datetime < new Date()) throw new Error("Reservation date cannot be before now")
	
	alert("Reservation made successfully")
	reservation.id = RESERVATION_DB.length
	RESERVATION_DB[RESERVATION_DB.length] = reservation
}

export function getReservations() {
	return RESERVATION_DB.filter(value => value !== null)
}

export function getFutureReservations() {
	const currentDate = new Date()
	currentDate.setHours(0, 0, 0, 0)
	return getReservations().filter((reserve) => {
		return reserve.datetime > currentDate
	})
}

export function getReservationsByDate(date) {
	if(!(date instanceof Date)) throw new TypeError("date must be a Date")
	
	return getReservations().filter((reserve) => {
		return reserve.datetime.getYear() == date.getYear() &&
			reserve.datetime.getMonth() == date.getMonth() &&
			reserve.datetime.getDate() == date.getDate()
	})
}

export function removeReservation(id) {
	RESERVATION_DB[idx] = null
}
