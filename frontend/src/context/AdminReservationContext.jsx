import { createContext, useContext } from "react";
import { useAccount } from "./AccountContext";

const CONTEXT = createContext(null);

export default function AdminReservationContext({children}) {
	const { accountToken } = useAccount();
	
	const forceDeleteReservation = async (reservation) => {
		
	};

	return <CONTEXT.Provider value={{}}>
		{children}
	</CONTEXT.Provider>
}


export function useAdminReservation() {
	return useContext(CONTEXT);
}
