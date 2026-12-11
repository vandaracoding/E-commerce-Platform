import React from "react";

import { Alert, Button } from "@mui/material";

export default function ErrorState({
	message = "Something went wrong.",
	onRetry,
}) {
	return (
		<Alert
			severity="error"
			action={
				onRetry ? (
					<Button color="inherit" size="small" onClick={onRetry}>
						Retry
					</Button>
				) : undefined
			}
		>
			{message}
		</Alert>
	);
}
