using DentalClinic.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DentalClinic.Controllers;

[ApiController]
[Route("api/currency")]
public sealed class CurrencyController(CurrencyRateService rates) : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("rates")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<ActionResult<CurrencyRateSnapshot>> GetRates(CancellationToken cancellationToken)
    {
        var snapshot = await rates.GetAsync(cancellationToken);
        if (snapshot is null) return StatusCode(503, new { message = "Official reference rates are temporarily unavailable." });
        return Ok(snapshot);
    }
}
