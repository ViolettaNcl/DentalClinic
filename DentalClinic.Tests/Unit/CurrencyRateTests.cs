using System.Text;
using DentalClinic.Services;
using Xunit;

namespace DentalClinic.Tests.Unit;

public class CurrencyRateTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 12, 12, 0, 0, TimeSpan.Zero);
    private const string Valid = """
        <ValCurs Date="12.12.2026">
          <Valute><CharCode>USD</CharCode><Nominal>1</Nominal><Value>80,0000</Value></Valute>
          <Valute><CharCode>EUR</CharCode><Nominal>1</Nominal><Value>100,0000</Value></Valute>
          <Valute><CharCode>DZD</CharCode><Nominal>100</Nominal><Value>62,5000</Value></Valute>
        </ValCurs>
        """;
    private static CurrencyRateSnapshot Parse(string xml) => CurrencyRateService.Parse(new MemoryStream(Encoding.UTF8.GetBytes(xml)), Now);

    [Fact]
    public void NormalizesNominalAndInvertsToQuotePerRuble()
    {
        var snapshot = Parse(Valid);
        Assert.Equal(1m, snapshot.Rates["RUB"]);
        Assert.Equal(0.0125m, snapshot.Rates["USD"]);
        Assert.Equal(0.01m, snapshot.Rates["EUR"]);
        Assert.Equal(1.6m, snapshot.Rates["DZD"]);
        Assert.Equal(new DateOnly(2026, 12, 12), snapshot.RateDate);
    }

    [Theory]
    [InlineData("DZD", "GBP")]
    [InlineData("62,5000", "0")]
    [InlineData("12.12.2026", "01.11.2026")]
    [InlineData("12.12.2026", "01.01.2027")]
    public void RejectsIncompleteOrInvalidSnapshots(string from, string to)
        => Assert.Throws<FormatException>(() => Parse(Valid.Replace(from, to)));
    [Fact]
    public void RejectsExternalEntities()
        => Assert.Throws<System.Xml.XmlException>(() => Parse("<!DOCTYPE ValCurs [<!ENTITY x SYSTEM 'file:///etc/passwd'>]>" + Valid));
}
