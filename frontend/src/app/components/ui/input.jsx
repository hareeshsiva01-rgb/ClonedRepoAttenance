import * as React from "react";
import { cn } from "./utils";

function Input({ className, type, ...props }) {
    return (
        <input
            type={type}
            className={cn(
                "input-field",
                className
            )}
            {...props}
        />
    );
}

export { Input };
