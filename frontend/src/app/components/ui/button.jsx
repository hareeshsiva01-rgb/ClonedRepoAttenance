import * as React from "react";
import { cn } from "./utils";

const Button = React.forwardRef(({
    className,
    variant = "default",
    size = "default",
    ...props
}, ref) => {

    const variantStyles = {
        default: "btn-primary",
        destructive: "btn-destructive bg-red-500 text-white hover:bg-red-600",
        outline: "btn-outline",
        secondary: "btn-secondary",
        ghost: "btn-ghost",
        link: "btn-link"
    };

    const sizeStyles = {
        default: "",
        sm: "btn-sm",
        lg: "btn-lg",
        icon: "btn-icon"
    };

    return (
        <button
            ref={ref}
            className={cn(
                "btn",
                variantStyles[variant] || variantStyles.default,
                sizeStyles[size] || sizeStyles.default,
                className
            )}
            {...props}
        />
    );
});

Button.displayName = "Button";

export { Button };
