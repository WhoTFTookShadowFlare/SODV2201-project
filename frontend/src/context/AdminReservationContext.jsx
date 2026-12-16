import { createContext, useContext } from "react";

const CONTEXT = createContext(null);

export default function AdminReservationContext({children}) {
	const forceDeleteReservation = async () => {
		
	};

	return <CONTEXT.Provider value={{}}>
		{children}
	</CONTEXT.Provider>
}


export function useAdminReservation() {
	return useContext(CONTEXT);
}
