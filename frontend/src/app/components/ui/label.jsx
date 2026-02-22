import * as React from "react";
import { cn } from "./utils";

function Label({ className, ...props }) {
    return (
        <label
            className={cn(
                "label-text",
                className
            )}
            {...props}
        />
    );
}

export { Label };
