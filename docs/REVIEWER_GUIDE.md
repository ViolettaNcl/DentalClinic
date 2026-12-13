# Reviewer guide

[Project README](../README.md) · [Русский](REVIEWER_GUIDE.ru.md) · [Case study](CASE_STUDY.md)

## Five-minute walkthrough

Open the [demo](https://dental-clinic-vjux.onrender.com/) (a cold start is possible), browse services and prices, doctors, mobile layout and [Studio](https://dental-clinic-vjux.onrender.com/pages/dental-studio.html). Do not submit real personal data. [Showcase](showcase/README.md) contains public browser captures.

## Fifteen-minute technical review

Read the [capability map](PRODUCT_MAP.md), [architecture](en/ARCHITECTURE.md), [domain workflows](DOMAIN_WORKFLOWS.md) and [engineering decisions](ENGINEERING_DECISIONS.md). Start in Program.cs, AppointmentRequestController, AppointmentSchedulingService and DentaAssistantService.

## Local verification

Follow [setup](en/DEVELOPER_GUIDE.md) and the [test strategy](TEST_STRATEGY.md). Use a separate test database. There is no default seeded admin; the operator provisions access. Do not look for or use real accounts. Authorization checks require synthetic accounts with distinct roles.

## Review criteria

Look beyond the technology list: booking integrity, access boundaries, SQL-first Denta, failure handling, migrations, localization, reproducible ML and documented limitations. [Release evidence](FINAL_RELEASE.md) distinguishes implemented source from verified deployment.
