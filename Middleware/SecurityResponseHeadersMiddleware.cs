namespace DentalClinic.Middleware;

/// <summary>
/// Adds conservative browser hardening headers that do not interfere with the
/// clinic's external fonts, maps, AI integrations or microphone-based features.
/// </summary>
public sealed class SecurityResponseHeadersMiddleware
{
    private readonly RequestDelegate _next;

    public SecurityResponseHeadersMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        context.Response.OnStarting(() =>
        {
            var headers = context.Response.Headers;
            headers["X-Content-Type-Options"] = "nosniff";
            headers["X-Frame-Options"] = "SAMEORIGIN";
            headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
            headers["X-Permitted-Cross-Domain-Policies"] = "none";
            headers["Permissions-Policy"] = "camera=(), geolocation=(self), payment=(), usb=()";

            // Authenticated API data (CRM, profile, admin analytics, etc.) must
            // not be stored in a shared/proxy/browser HTTP cache. Static assets
            // remain cacheable and public API responses keep their normal policy.
            var path=context.Request.Path;
            var api=path.StartsWithSegments("/api");
            var sensitive=path.StartsWithSegments("/api/auth") || path.StartsWithSegments("/api/privacy-requests")
                || path.StartsWithSegments("/api/privacy-export") || path.StartsWithSegments("/api/marketing-preferences")
                || path.StartsWithSegments("/api/compliance-overview") || path.StartsWithSegments("/api/maintenance")
                || path.StartsWithSegments("/api/compliance-audit") || path.StartsWithSegments("/api/system-health");
            if (api && (context.User.Identity?.IsAuthenticated == true || sensitive
                || (!HttpMethods.IsGet(context.Request.Method) && !HttpMethods.IsHead(context.Request.Method))))
            {
                headers["Cache-Control"] = "no-store";
                headers["Pragma"] = "no-cache";
            }

            if (sensitive || path.Equals(new PathString("/pages/legal.html")) || path.Equals(new PathString("/pages/privacy-admin.html")) || path.Equals(new PathString("/pages/system-health.html")))
                headers["Referrer-Policy"] = "no-referrer";

            return Task.CompletedTask;
        });

        await _next(context);
    }
}

public static class SecurityResponseHeadersExtensions
{
    public static IApplicationBuilder UseSecurityResponseHeaders(this IApplicationBuilder app) =>
        app.UseMiddleware<SecurityResponseHeadersMiddleware>();
}
