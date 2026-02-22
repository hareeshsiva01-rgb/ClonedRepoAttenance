"use client";

import * as React from "react";
import { cn } from "./utils";

function Avatar({
    className,
    ...props
}) {
    return (
        <div
            className={cn(
                "relative flex size-10 shrink-0 overflow-hidden rounded-full",
                className,
            )}
            {...props}
        />
    );
}

function AvatarImage({
    className,
    ...props
}) {
    return (
        <img
            className={cn("aspect-square size-full", className)}
            {...props}
        />
    );
}

function AvatarFallback({
    className,
    ...props
}) {
    return (
        <div
            className={cn(
                "bg-muted flex size-full items-center justify-center rounded-full",
                className,
            )}
            {...props}
        />
    );
}

export { Avatar, AvatarImage, AvatarFallback };
