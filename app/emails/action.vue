<script setup lang="ts">
type Props = {
  preheader: string;
  title: string;
  text: string;
  buttonUrl: string;
  buttonText: string;
};

withDefaults(defineProps<Props>(), {
  preheader: "%%PREHEADER%%",
  title: "%%TITLE%%",
  text: "%%TEXT%%",
  buttonUrl: "%%BUTTON_URL%%",
  buttonText: "%%BUTTON_TEXT%%",
});

definePreviewProps<Props>({
  preheader: "Potvrďte svoju e-mailovú adresu",
  title: "Potvrďte, že ste to vy!",
  text: "Pre dokončenie overenia účtu kliknite na nasledujúce tlačidlo.",
  buttonUrl: "https://debrief.sda.sk/verify?token=preview",
  buttonText: "Potvrdiť emailovú identitu",
});
</script>

<template>
  <Html lang="sk">
    <Head>
      <meta name="color-scheme" content="light dark" />
      <meta name="supported-color-schemes" content="light dark" />
      <style>
        @import "@maizzle/tailwindcss";
      </style>
    </Head>

    <Body class="bg-zinc-100 font-sans">
      <Preheader>{{ preheader }}</Preheader>

      <Container class="max-w-xl py-6">
        <Section class="rounded-lg border border-zinc-300 bg-white px-6 py-6">
          <Heading level="1" class="text-xl text-zinc-800">
            {{ title }}
          </Heading>
          <Text class="mt-2 text-zinc-600">{{ text }}</Text>

          <div class="mt-6">
            <Button
              :href="buttonUrl"
              align="left"
              class="rounded-md bg-[#15803d] px-5 py-3 font-semibold text-white">
              {{ buttonText }}
            </Button>
          </div>

          <Text class="mt-6 text-sm text-zinc-500">
            Ak tlačidlo nefunguje, otvorte tento odkaz:<br />
            <Link :href="buttonUrl" class="break-all text-[#15803d]">
              {{ buttonUrl }}
            </Link>
          </Text>
        </Section>

        <Text class="mt-4 text-center text-xs text-zinc-500">
          DebRIEF · Slovenská debatná asociácia
        </Text>
      </Container>
    </Body>
  </Html>
</template>
