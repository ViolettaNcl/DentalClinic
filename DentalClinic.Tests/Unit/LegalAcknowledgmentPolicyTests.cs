using DentalClinic.Services;
using Xunit;
namespace DentalClinic.Tests.Unit;
public class LegalAcknowledgmentPolicyTests
{
    [Theory]
    [InlineData(true,true,"2026-12-10-v1",true)]
    [InlineData(false,true,"2026-12-10-v1",false)]
    [InlineData(true,false,"2026-12-10-v1",false)]
    [InlineData(true,true,"old",false)]
    [InlineData(true,true,null,false)]
    public void RequiresBothAffirmationsAndCurrentVersion(bool terms,bool adult,string? version,bool expected)
        => Assert.Equal(expected,LegalAcknowledgmentPolicy.IsAccepted(terms,adult,version));
}
