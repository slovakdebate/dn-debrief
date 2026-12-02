<script setup lang="ts">
type Props = {
  preheader: string;
  title: string;
  text: string;
};

withDefaults(defineProps<Props>(), {
  preheader: "%%PREHEADER%%",
  title: "%%TITLE%%",
  text: "%%TEXT%%",
});

definePreviewProps<Props>({
  preheader: "Prehľad noviniek na platforme DebRIEF",
  title: "Vitajte na DebRIEF",
  text: "Toto je náhľad transakčného e-mailu v Maizzle.",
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
        </Section>

        <Text class="mt-4 text-center text-xs text-zinc-500">
          DebRIEF · Slovenská debatná asociácia
        </Text>
      </Container>
    </Body>
  </Html>
</template>
