package br.com.ferroenavalha.arquitetura;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchRule;
import org.junit.jupiter.api.Test;

class ArquiteturaModularTest {

    @Test
    void dominioNaoDependeDeCamadasExternas() {
        var classes = new ClassFileImporter()
                .withImportOption(new ImportOption.DoNotIncludeTests())
                .importPackages("br.com.ferroenavalha");
        ArchRule regra = noClasses().that().resideInAPackage("..domain..")
                .should().dependOnClassesThat()
                .resideInAnyPackage("..application..", "..infrastructure..", "..controller..");

        regra.check(classes);
    }

    @Test
    void camadaDeAplicacaoNaoDependeDosControllers() {
        var classes = new ClassFileImporter()
                .withImportOption(new ImportOption.DoNotIncludeTests())
                .importPackages("br.com.ferroenavalha");
        ArchRule regra = noClasses().that().resideInAPackage("..application..")
                .should().dependOnClassesThat().resideInAPackage("..controller..");

        regra.check(classes);
    }
}
