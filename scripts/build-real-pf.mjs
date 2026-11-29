import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const chunksDir = path.join(ROOT, "data", "chunks");

const qData = [
  // pf-001: Compilation pipeline
  {
    subtopic: "Java Compilation and Execution Lifecycle",
    difficulty: "Easy",
    pattern: "TCS NQT / Infosys",
    question: "What is the exact sequence of phases through which Java source code (`.java`) is compiled and executed by the Java Virtual Machine?",
    code: "",
    options: [
      "Java source code (.java) -> javac compiler -> Bytecode (.class) -> ClassLoader -> Bytecode Verifier -> JIT Compiler / Interpreter -> Native Machine Code",
      "Java source code (.java) -> JVM -> Native Assembler -> Object file -> Linker -> Executable Binary",
      "Java source code (.java) -> JIT Compiler -> Bytecode (.class) -> ClassLoader -> Native OS execution",
      "Java source code (.java) -> ClassLoader -> javac compiler -> Bytecode Verifier -> Machine Code"
    ],
    correctIndex: 0,
    explanation: "The `javac` compiler translates human-readable `.java` source files into platform-independent bytecode stored in `.class` files. When executed, the JVM's `ClassLoader` loads the bytecode, the `Bytecode Verifier` checks for security and structural validity, and the Execution Engine (Interpreter + JIT compiler) converts bytecode into native machine instructions.",
    takeaway: "Java follows the .java -> javac -> .class bytecode -> ClassLoader -> Verifier -> JIT/Interpreter pipeline."
  },
  // pf-002: Bytecode Magic Number
  {
    subtopic: "Class File Format Magic Number",
    difficulty: "Easy",
    pattern: "Cognizant GenC / Accenture",
    question: "Every compiled Java `.class` file begins with a mandatory 4-byte magic number in hexadecimal. What is this magic number?",
    code: "",
    options: [
      "0xCAFEBABE",
      "0xDEADBEEF",
      "0xJAVA0001",
      "0xBAADF00D"
    ],
    correctIndex: 0,
    explanation: "The first 4 bytes of every standard Java `.class` file format is `0xCAFEBABE`. The JVM ClassLoader checks these 4 magic bytes first to verify that the file is indeed a valid Java class file before parsing class metadata and bytecode.",
    takeaway: "0xCAFEBABE is the mandatory 4-byte magic number identifying valid Java .class files."
  },
  // pf-003: JDK vs JRE vs JVM
  {
    subtopic: "JDK vs JRE vs JVM Architecture",
    difficulty: "Easy",
    pattern: "Wipro NLTH / TCS NQT",
    question: "Which of the following statements correctly expresses the architectural relationship between JDK, JRE, and JVM?",
    code: "",
    options: [
      "JDK = JRE + Development Tools (like javac, jdb); JRE = JVM + Core Class Libraries",
      "JVM = JRE + Development Tools; JDK = JVM + Operating System API",
      "JRE = JDK + JVM + Third-party plugins",
      "JDK, JRE, and JVM are completely identical components packaged under different names"
    ],
    correctIndex: 0,
    explanation: "The JDK (Java Development Kit) is the complete software package for developing Java applications and includes the JRE plus development tools like the compiler (`javac`), debugger (`jdb`), and archiver (`jar`). The JRE (Java Runtime Environment) provides the runtime environment and contains the JVM plus core runtime libraries (`rt.jar` / `java.base`). The JVM executes bytecode.",
    takeaway: "JDK contains JRE plus developer tools; JRE contains JVM plus core class libraries."
  },
  // pf-004: Static Block Execution Timing
  {
    subtopic: "Static Block Execution Timing",
    difficulty: "Medium",
    pattern: "Infosys InfyTQ / Google Screening",
    question: "What is the output of running the following Java program?",
    code: "public class Test {\n    static {\n        System.out.print(\"Static \");\n    }\n    public static void main(String[] args) {\n        System.out.print(\"Main \");\n    }\n}",
    options: [
      "Static Main ",
      "Main Static ",
      "Main ",
      "Static "
    ],
    correctIndex: 0,
    explanation: "A `static` initialization block is executed automatically by the JVM when the class is loaded and initialized into memory, which occurs before the `main()` method is ever invoked. Therefore, `\"Static \"` is printed first during class initialization, followed by `\"Main \"`.",
    takeaway: "Static blocks execute when the class is initialized, strictly before the main method runs."
  },
  // pf-005: Static Block without main
  {
    subtopic: "Execution Without Main Method in Java 7+",
    difficulty: "Medium",
    pattern: "SCJP / Oracle Certified Professional",
    question: "In Java 7 and later versions, what happens when you attempt to run a class that contains a static block but NO `main()` method?",
    code: "public class NoMain {\n    static {\n        System.out.println(\"Hello from static block!\");\n        System.exit(0);\n    }\n}",
    options: [
      "It throws a runtime error: Main method not found in class NoMain",
      "It prints \"Hello from static block!\" and terminates successfully",
      "It fails compilation with error: main method required",
      "It enters an infinite loop waiting for an entry point"
    ],
    correctIndex: 0,
    explanation: "Up to Java 6, the static block would execute before checking for `main()`, allowing `System.exit(0)` to terminate normally. Starting from Java 7, the JVM launcher explicitly verifies the existence and signature of `public static void main(String[] args)` before class initialization, throwing a runtime `Error: Main method not found in class NoMain`.",
    takeaway: "Java 7+ strictly verifies the presence of main() before class initialization; static blocks cannot bypass main."
  },
  // pf-006: Main Method Signature Variations
  {
    subtopic: "Valid main() Method Signatures",
    difficulty: "Medium",
    pattern: "TCS NQT / Accenture",
    question: "Which of the following is a VALID entry point method signature that the JVM launcher recognizes to start a standard Java application?",
    code: "",
    options: [
      "static public void main(String... args)",
      "public void main(String[] args)",
      "public static int main(String[] args)",
      "static void main(String[] args)"
    ],
    correctIndex: 0,
    explanation: "The order of access modifiers `public` and `static` can be swapped (`static public void main`). Furthermore, Java varargs syntax (`String... args`) is compiled into a 1D array (`String[] args`) and is recognized by the JVM launcher as an authentic application entry point. Return type MUST be `void` and visibility MUST be `public`.",
    takeaway: "static public void main(String... args) is a fully valid JVM application entry point."
  },
  // pf-007: Overloading main()
  {
    subtopic: "Overloading the main() Method",
    difficulty: "Easy",
    pattern: "Cognizant / Capgemini",
    question: "Can the `main()` method be overloaded in a Java class, and what will the JVM invoke when starting the program?",
    code: "public class Demo {\n    public static void main(String[] args) {\n        System.out.print(\"Original \");\n    }\n    public static void main(int[] args) {\n        System.out.print(\"Overloaded \");\n    }\n}",
    options: [
      "Yes, main() can be overloaded, and the JVM will automatically invoke ONLY main(String[] args)",
      "No, overloading main() causes a compile-time duplicate method error",
      "Yes, and the JVM invokes both overloads in sequential order",
      "Yes, but it throws an AmbiguousMethodException at runtime"
    ],
    correctIndex: 0,
    explanation: "`main()` is a regular static method and can be overloaded with different parameter lists. However, the standard JVM launcher exclusively invokes `public static void main(String[] args)` as the application entry point. Other overloads must be called explicitly from code.",
    takeaway: "main() can be overloaded like any method, but the JVM launcher only calls main(String[] args)."
  },
  // pf-008: Final, Synchronized, Strictfp on main()
  {
    subtopic: "Modifiers Allowed on main()",
    difficulty: "Hard",
    pattern: "Google Screening / SCJP",
    question: "Which combination of modifiers is completely legal on the `main()` entry point method in Java?",
    code: "public static final synchronized strictfp void main(String[] args) {\n    System.out.println(\"Valid!\");\n}",
    options: [
      "The method compiles and executes successfully because final, synchronized, and strictfp are all permitted on main()",
      "Compile-time error: main() cannot be declared final",
      "Compile-time error: main() cannot be declared synchronized",
      "Runtime exception: JVM refuses to launch a main method with strictfp"
    ],
    correctIndex: 0,
    explanation: "The JVM specification requires that `main` be `public`, `static`, return `void`, and accept `String[]`. Modifiers like `final` (prevents overriding if class is extended), `synchronized` (locks the class object during execution), and `strictfp` (enforces strict IEEE-754 precision) are all completely valid on `main()`.",
    takeaway: "final, synchronized, and strictfp can all be legally applied to the public static void main() method."
  },
  // pf-009: Command-Line Arguments Array Length
  {
    subtopic: "Command-Line Arguments Sizing",
    difficulty: "Easy",
    pattern: "TCS NQT / Wipro",
    question: "If a Java program is executed from the terminal as `java App Apple Banana Cherry`, what is `args.length` and what is the value of `args[0]`?",
    code: "public class App {\n    public static void main(String[] args) {\n        System.out.println(args.length + \" \" + args[0]);\n    }\n}",
    options: [
      "args.length = 3 and args[0] = \"Apple\"",
      "args.length = 4 and args[0] = \"App\"",
      "args.length = 4 and args[0] = \"java\"",
      "args.length = 3 and args[0] = \"App\""
    ],
    correctIndex: 0,
    explanation: "In Java, unlike in C and C++, the program name (`App`) is NOT included in the `args` array. The `args` array contains strictly the arguments passed after the class name. Therefore, `args.length = 3` and `args[0] = \"Apple\"`.",
    takeaway: "In Java, command-line arguments do not include the program name: args[0] is the first user argument."
  },
  // pf-010: No Command-Line Arguments Passed
  {
    subtopic: "Command-Line Arguments When None Provided",
    difficulty: "Easy",
    pattern: "Infosys / Accenture",
    question: "If a Java application is executed without any command-line arguments (`java App`), what is the state of the `args` parameter inside `main()`?",
    code: "public class App {\n    public static void main(String[] args) {\n        System.out.println(args == null);\n        System.out.println(args.length);\n    }\n}",
    options: [
      "args is non-null and args.length is 0",
      "args is null and accessing args.length throws NullPointerException",
      "args contains a single null element (args.length = 1)",
      "args contains an empty string (args[0] = \"\")"
    ],
    correctIndex: 0,
    explanation: "When no arguments are supplied on the command line, the JVM instantiates an empty array of Strings (`new String[0]`). Therefore, `args` is NOT null; it is a valid array object with `args.length == 0`.",
    takeaway: "When no command-line arguments are passed, args is an empty non-null array of length 0."
  },
  // pf-011: Local Variable Definite Assignment
  {
    subtopic: "Local Variable Definite Assignment",
    difficulty: "Medium",
    pattern: "TCS NQT / Cognizant",
    question: "What is the result of attempting to compile and run the following Java code?",
    code: "public class Test {\n    public static void main(String[] args) {\n        int x;\n        if (args.length > 0) {\n            x = 10;\n        }\n        System.out.println(x);\n    }\n}",
    options: [
      "Compilation error: variable x might not have been initialized",
      "Prints 0",
      "Prints 10",
      "Throws NullPointerException at runtime"
    ],
    correctIndex: 0,
    explanation: "In Java, local variables inside methods are NOT assigned default values. The Java compiler enforces the rule of **definite assignment**: every local variable must be guaranteed to have been assigned a value before any access. Because the `if` condition might evaluate to false, `x` might be uninitialized, causing a compile-time error.",
    takeaway: "Local variables do not receive default values and must be definitely assigned before use."
  },
  // pf-012: Instance Variable Default Values
  {
    subtopic: "Instance Variable Default Initialization",
    difficulty: "Easy",
    pattern: "Infosys InfyTQ / Wipro",
    question: "What will be printed when an instance of `Defaults` is created and its fields are printed?",
    code: "public class Defaults {\n    int a;\n    boolean b;\n    String s;\n    public static void main(String[] args) {\n        Defaults d = new Defaults();\n        System.out.println(d.a + \" \" + d.b + \" \" + d.s);\n    }\n}",
    options: [
      "0 false null",
      "0 true null",
      "0 false \"\"",
      "Compilation error: fields must be explicitly initialized"
    ],
    correctIndex: 0,
    explanation: "Unlike local variables, instance fields and static fields in Java are automatically initialized to default values by the JVM when memory is allocated on the heap: numeric primitives to `0` or `0.0`, boolean to `false`, and reference types (like `String`) to `null`.",
    takeaway: "Instance fields default to 0 for numeric primitives, false for boolean, and null for references."
  },
  // pf-013: JVM Runtime Data Areas
  {
    subtopic: "JVM Memory Structure Areas",
    difficulty: "Medium",
    pattern: "Google / Amazon Screening",
    question: "Which JVM runtime data area is SHARED among all concurrent threads in a running application?",
    code: "",
    options: [
      "Heap and Method Area (Metaspace)",
      "JVM Stack and PC Register",
      "JVM Stack and Native Method Stack",
      "PC Register and Native Method Stack"
    ],
    correctIndex: 0,
    explanation: "In JVM memory architecture, the **Heap** (storing all objects and arrays) and the **Method Area / Metaspace** (storing class metadata, static fields, and runtime constant pool) are shared across all threads. By contrast, the JVM Stack, Program Counter (PC) Register, and Native Method Stack are created per-thread.",
    takeaway: "Heap and Method Area/Metaspace are shared across all threads; Stacks and PC registers are thread-private."
  },
  // pf-014: Stack vs Heap Allocation
  {
    subtopic: "Stack vs Heap Allocation Rules",
    difficulty: "Medium",
    pattern: "GATE CS / TCS NQT",
    question: "In the code below, where are the variable `emp` and the created `Employee` object allocated in memory?",
    code: "public void process() {\n    Employee emp = new Employee();\n}",
    options: [
      "The reference variable emp is allocated on the JVM Stack; the actual Employee object is allocated on the Heap",
      "Both the reference variable emp and the Employee object are allocated on the Heap",
      "Both the reference variable emp and the Employee object are allocated on the Stack",
      "The Employee object is allocated in the Method Area"
    ],
    correctIndex: 0,
    explanation: "Local variables declared inside methods reside on the **JVM Stack** in the active stack frame. In this case, `emp` is a local reference variable storing the 32/64-bit reference address on the stack. The `new Employee()` expression instantiates the actual object payload dynamically on the **Heap**.",
    takeaway: "Local reference variables reside on the thread stack, pointing to objects instantiated on the heap."
  },
  // pf-015: StackOverflowError vs OutOfMemoryError
  {
    subtopic: "StackOverflowError vs OutOfMemoryError",
    difficulty: "Medium",
    pattern: "Cognizant / Accenture",
    question: "What throwable error occurs when a method calls itself infinitely without a base case in Java?",
    code: "public class Recursion {\n    public static void recursive() {\n        recursive();\n    }\n    public static void main(String[] args) {\n        recursive();\n    }\n}",
    options: [
      "java.lang.StackOverflowError",
      "java.lang.OutOfMemoryError: Java heap space",
      "java.lang.ArithmeticException",
      "java.lang.NullPointerException"
    ],
    correctIndex: 0,
    explanation: "Every method invocation pushes a new stack frame onto the JVM Stack. Infinite recursion without a base case continually consumes stack memory until the stack depth limit is exceeded, throwing `java.lang.StackOverflowError` (an `Error`, not an `Exception`).",
    takeaway: "Infinite recursion exhausts stack frame memory and throws java.lang.StackOverflowError."
  },
  // pf-016: Garbage Collection Eligibility
  {
    subtopic: "Garbage Collection Eligibility Rules",
    difficulty: "Medium",
    pattern: "Infosys InfyTQ / SCJP",
    question: "How many objects become eligible for Garbage Collection after line 7 executes?",
    code: "1: class Node {}\n2: public class Test {\n3:     public static void main(String[] args) {\n4:         Node a = new Node(); // Object 1\n5:         Node b = new Node(); // Object 2\n6:         a = b;\n7:         // POINT X\n8:     }\n9: }",
    options: [
      "Exactly 1 object (Object 1)",
      "2 objects",
      "0 objects",
      "Both objects a and b"
    ],
    correctIndex: 0,
    explanation: "Line 4 creates Object 1 referenced by `a`. Line 5 creates Object 2 referenced by `b`. On line 6, `a = b` reassigns `a` to point to Object 2. Now, Object 1 has no active references pointing to it from any live GC root. Thus, exactly 1 object (Object 1) becomes eligible for GC.",
    takeaway: "An object is eligible for garbage collection as soon as no live references point to it."
  },
  // pf-017: Island of Isolation GC
  {
    subtopic: "Island of Isolation in Garbage Collection",
    difficulty: "Hard",
    pattern: "Google / Amazon Screening",
    question: "Two objects `x` and `y` reference each other (`x.ref = y; y.ref = x;`). Then both references are set to null (`x = null; y = null;`). Are they collected by the JVM Garbage Collector?",
    code: "class Node { Node ref; }\nNode x = new Node();\nNode y = new Node();\nx.ref = y;\ny.ref = x;\nx = null;\ny = null;",
    options: [
      "Yes, both objects are eligible for GC because neither is reachable from any live GC root (Island of Isolation)",
      "No, circular references prevent the objects from ever being garbage collected, causing a memory leak",
      "Only object x is collected; object y remains allocated",
      "The JVM throws a CircularReferenceException"
    ],
    correctIndex: 0,
    explanation: "Modern JVMs use **tracing garbage collection** (reachability analysis from GC roots: thread stacks, static references, JNI pointers) rather than naive reference counting. Even though `x` and `y` reference each other, the entire cluster is unreachable from any GC root (an Island of Isolation) and is safely collected.",
    takeaway: "JVM reachability analysis collects islands of isolation even if objects hold circular references to each other."
  },
  // pf-018: System.gc() Semantics
  {
    subtopic: "System.gc() Method Behavior",
    difficulty: "Easy",
    pattern: "TCS NQT / Wipro",
    question: "What is guaranteed when a program executes `System.gc();` in Java?",
    code: "System.gc();",
    options: [
      "The JVM is requested to run the garbage collector, but immediate execution is not guaranteed",
      "All unreferenced objects in heap memory are guaranteed to be destroyed immediately",
      "The calling thread is paused until full garbage collection completes",
      "The JVM shuts down and restarts the garbage collector thread"
    ],
    correctIndex: 0,
    explanation: "`System.gc()` (and `Runtime.getRuntime().gc()`) simply suggests to the JVM that an effort be made toward recycling unused objects. The JVM specification gives zero guarantee that the garbage collector will actually run immediately or at all.",
    takeaway: "System.gc() only requests garbage collection; the JVM does not guarantee immediate execution."
  },
  // pf-019: Class Naming and Public Class File Rule
  {
    subtopic: "Source File Naming and Public Classes",
    difficulty: "Easy",
    pattern: "Capgemini / Cognizant",
    question: "What rule governs the relationship between the name of a Java source file and the `public` class defined within it?",
    code: "",
    options: [
      "A source file can contain at most ONE public class, and the file name must match that public class name exactly (case-sensitive) with .java extension",
      "A source file can contain unlimited public classes if they share the same package",
      "The source file name must match the package name, not the class name",
      "A public class can be saved under any arbitrary file name"
    ],
    correctIndex: 0,
    explanation: "The Java Language Specification (JLS) requires that a single `.java` compilation unit contain at most one `public` class. If a `public` class exists, the file name MUST match that class name verbatim (e.g. `public class Calculator` must be saved in `Calculator.java`).",
    takeaway: "A .java file can have at most one public class, and the file name must match it exactly."
  },
  // pf-020: Package Statement Position
  {
    subtopic: "Package Statement Positioning Rule",
    difficulty: "Easy",
    pattern: "Accenture / TCS",
    question: "Where must the `package` statement appear in a Java source file?",
    code: "",
    options: [
      "It must be the very first statement in the file (excluding comments and whitespace)",
      "It can appear anywhere before the class definition, even after import statements",
      "It must appear inside the public class body",
      "It must appear at the very end of the file after all class declarations"
    ],
    correctIndex: 0,
    explanation: "In Java, the `package` statement declares the namespace to which the compilation unit belongs and MUST be the first non-comment statement in the `.java` file, preceding any `import` statements and class definitions.",
    takeaway: "The package statement must be the very first non-comment statement in a Java source file."
  },
  // pf-021: Access Modifiers Table
  {
    subtopic: "Protected Access Modifier Scope",
    difficulty: "Medium",
    pattern: "TCS NQT / Infosys",
    question: "Where can a member declared with the `protected` access modifier be accessed in Java?",
    code: "",
    options: [
      "Within the same package by any class, AND by subclasses in different packages through inheritance",
      "Only within the declaring class and its subclasses in the same package",
      "Anywhere across the entire application by any class",
      "Strictly within the same package with no subclass access outside"
    ],
    correctIndex: 0,
    explanation: "A `protected` member has package-private visibility (accessible to all classes in the same package) PLUS accessibility to subclasses in other packages (when accessed through inheritance / `super`).",
    takeaway: "protected members are accessible within the same package and to subclasses in different packages."
  },
  // pf-022: Final Variable Reassignment
  {
    subtopic: "Final Variable Immutability",
    difficulty: "Easy",
    pattern: "Cognizant / Wipro",
    question: "What happens when you attempt to reassign a `final` primitive variable after initialization?",
    code: "public class Test {\n    public static void main(String[] args) {\n        final int MAX = 100;\n        MAX = 200;\n        System.out.println(MAX);\n    }\n}",
    options: [
      "Compilation error: cannot assign a value to final variable MAX",
      "Prints 200",
      "Throws an IllegalAccessException at runtime",
      "Prints 100 with a compiler warning"
    ],
    correctIndex: 0,
    explanation: "A variable declared with `final` can be assigned a value only once. Attempting to reassign `MAX = 200` causes an immediate compile-time error: `cannot assign a value to final variable MAX`.",
    takeaway: "A final variable can be initialized only once and cannot be reassigned."
  },
  // pf-023: Blank Final Variable Initialization
  {
    subtopic: "Blank Final Variable Initialization",
    difficulty: "Medium",
    pattern: "SCJP / Head First Java",
    question: "If an instance variable is declared `final` without an initial value (a blank final variable), where MUST it be initialized?",
    code: "public class Circle {\n    final double radius; // blank final\n}",
    options: [
      "Inside an instance initializer block OR in every constructor of the class",
      "Inside any method of the class before it is read",
      "Inside a static initializer block",
      "It is automatically initialized to 0.0"
    ],
    correctIndex: 0,
    explanation: "A blank `final` instance variable does NOT receive a default value. It MUST be assigned a value exactly once in either an instance initializer block OR in every constructor of the class, ensuring it is initialized when any object is constructed.",
    takeaway: "A blank final instance variable must be initialized in an instance block or in every constructor."
  },
  // pf-024: Final Reference vs Object State
  {
    subtopic: "Final Reference Variable Mutability",
    difficulty: "Medium",
    pattern: "Infosys InfyTQ / Google",
    question: "What is the result of executing the following Java program?",
    code: "import java.util.ArrayList;\npublic class Test {\n    public static void main(String[] args) {\n        final ArrayList<String> list = new ArrayList<>();\n        list.add(\"Java\");\n        list.add(\"TNP\");\n        System.out.println(list.size());\n    }\n}",
    options: [
      "Prints 2",
      "Compilation error: list is final and cannot be modified",
      "Throws UnsupportedOperationException at runtime",
      "Prints 0"
    ],
    correctIndex: 0,
    explanation: "In Java, making an object reference `final` means the *reference variable* cannot be reassigned to point to another object (`list = new ArrayList<>()` would fail). However, the internal state of the referenced object itself remains completely mutable, so `list.add(...)` succeeds.",
    takeaway: "A final reference cannot point to a new object, but the internal state of the object remains mutable."
  },
  // pf-025: ClassLoader Hierarchy
  {
    subtopic: "ClassLoader Delegation Hierarchy",
    difficulty: "Hard",
    pattern: "Google / Amazon Screening",
    question: "In what order does the standard Java ClassLoader subsystem delegate class loading under the Parent Delegation Model?",
    code: "",
    options: [
      "Application (System) ClassLoader delegates to Platform (Extension) ClassLoader, which delegates to Bootstrap ClassLoader",
      "Bootstrap ClassLoader delegates down to Application ClassLoader",
      "All ClassLoaders load classes concurrently in parallel threads",
      "The JVM loads classes directly from the current working directory without delegation"
    ],
    correctIndex: 0,
    explanation: "Java ClassLoaders follow the **Parent Delegation Model**: when a class loader receives a request, it delegates to its parent first. The request travels upward: Application ClassLoader -> Platform/Extension ClassLoader -> Bootstrap ClassLoader. Only if parent loaders fail to find the class does the child attempt to load it.",
    takeaway: "Java ClassLoader follows parent delegation: Application -> Platform -> Bootstrap ClassLoader."
  },
  // pf-026: ClassNotFoundException vs NoClassDefFoundError
  {
    subtopic: "ClassNotFoundException vs NoClassDefFoundError",
    difficulty: "Hard",
    pattern: "Google / Top Tech Screening",
    question: "What is the key difference between `ClassNotFoundException` and `NoClassDefFoundError` in Java?",
    code: "",
    options: [
      "ClassNotFoundException occurs when dynamically loading a class by name (e.g., Class.forName) and the class is missing; NoClassDefFoundError occurs when a class was present during compile-time but missing at runtime",
      "ClassNotFoundException is an Error; NoClassDefFoundError is a checked Exception",
      "NoClassDefFoundError only occurs when compiling; ClassNotFoundException occurs only when running",
      "They are two names for the identical runtime exception"
    ],
    correctIndex: 0,
    explanation: "`ClassNotFoundException` is a checked Exception thrown when an application attempts to load a class dynamically at runtime via string reflection (`Class.forName()`, `ClassLoader.loadClass()`) and no definition is found. `NoClassDefFoundError` is an `Error` thrown when a class was compiled successfully, but at runtime the JVM or ClassLoader cannot find the class definition during static reference or instantiation.",
    takeaway: "ClassNotFoundException is dynamic reflection failure; NoClassDefFoundError is compiled dependency missing at runtime."
  },
  // pf-027: Static Initializer Inheritance Order
  {
    subtopic: "Static and Instance Initialization Order",
    difficulty: "Hard",
    pattern: "Infosys SP / TCS Digital",
    question: "What is the exact output of running this program?",
    code: "class Parent {\n    static { System.out.print(\"1 \"); }\n    {\n        System.out.print(\"2 \");\n    }\n    Parent() { System.out.print(\"3 \"); }\n}\nclass Child extends Parent {\n    static { System.out.print(\"4 \"); }\n    {\n        System.out.print(\"5 \");\n    }\n    Child() { System.out.print(\"6 \"); }\n}\npublic class Test {\n    public static void main(String[] args) {\n        new Child();\n    }\n}",
    options: [
      "1 4 2 3 5 6 ",
      "1 2 3 4 5 6 ",
      "4 1 2 3 5 6 ",
      "1 4 3 2 6 5 "
    ],
    correctIndex: 0,
    explanation: "Execution order during class loading and instantiation: 1) Parent static block (`1`), 2) Child static block (`4`), 3) Parent instance block (`2`), 4) Parent constructor (`3`), 5) Child instance block (`5`), 6) Child constructor (`6`).",
    takeaway: "Initialization order: Parent static -> Child static -> Parent instance -> Parent constructor -> Child instance -> Child constructor."
  },
  // pf-028: Transient Keyword
  {
    subtopic: "Transient Modifier Semantics",
    difficulty: "Medium",
    pattern: "TCS NQT / Cognizant",
    question: "What is the purpose of the `transient` keyword when applied to an instance variable in a serializable Java class?",
    code: "class User implements java.io.Serializable {\n    String username;\n    transient String password;\n}",
    options: [
      "It prevents the variable from being serialized to disk/network stream (its value restores as default upon deserialization)",
      "It makes the variable thread-safe and atomic across threads",
      "It marks the variable as constant and immutable",
      "It forces the variable to be stored in CPU registers"
    ],
    correctIndex: 0,
    explanation: "The `transient` modifier indicates that a field should not be serialized when the object is converted into a byte stream via `ObjectOutputStream`. Upon deserialization, transient fields are initialized to their default values (e.g. `null` for objects).",
    takeaway: "transient variables are ignored during serialization and reset to default values upon deserialization."
  },
  // pf-029: Volatile Keyword
  {
    subtopic: "Volatile Modifier and Memory Visibility",
    difficulty: "Hard",
    pattern: "Google / Amazon Screening",
    question: "What does the `volatile` modifier guarantee for a variable accessed by multiple threads in Java?",
    code: "private volatile boolean flag = true;",
    options: [
      "It guarantees visibility of changes across threads (reads/writes directly to main memory) and prevents instruction reordering",
      "It guarantees atomic increment operations like flag++",
      "It prevents multiple threads from reading the variable simultaneously",
      "It places the variable in the thread-local stack"
    ],
    correctIndex: 0,
    explanation: "`volatile` establishes a happens-before relationship: any write to a volatile variable is immediately flushed to main memory, and any read bypasses CPU caches to fetch the latest value from main memory. It also prevents compiler instruction reordering, but does NOT guarantee atomicity for compound operations like `count++`.",
    takeaway: "volatile guarantees memory visibility and prevents instruction reordering, but does not make compound operations atomic."
  },
  // pf-030: Strictfp Keyword
  {
    subtopic: "strictfp Modifier Precision",
    difficulty: "Hard",
    pattern: "SCJP / Oracle",
    question: "What effect does the `strictfp` keyword have when placed on a Java class or method?",
    code: "public strictfp class MathOps {\n    double calculate(double a, double b) {\n        return a / b;\n    }\n}",
    options: [
      "It restricts floating-point computations to strictly adhere to the IEEE-754 standard across all CPU architectures, ensuring identical results everywhere",
      "It rounds all double values to two decimal places automatically",
      "It forces calculations to be performed on integer ALUs",
      "It disables floating point division by zero"
    ],
    correctIndex: 0,
    explanation: "`strictfp` (strict floating point) forces floating-point calculations to adhere strictly to the IEEE 754 standard without taking advantage of faster extended-precision registers (like 80-bit x87 registers). This guarantees identical floating-point outcomes on all hardware platforms.",
    takeaway: "strictfp guarantees platform-independent, bit-exact IEEE-754 floating point arithmetic."
  },
  // pf-031: Static Import
  {
    subtopic: "Static Import Semantics",
    difficulty: "Easy",
    pattern: "Capgemini / Accenture",
    question: "How can the static `sqrt()` method from `java.lang.Math` be imported so it can be called as `sqrt(16)` without prefixing `Math.`?",
    code: "",
    options: [
      "import static java.lang.Math.sqrt;",
      "static import java.lang.Math.sqrt;",
      "import java.lang.Math.static.sqrt;",
      "include static java.lang.Math.sqrt;"
    ],
    correctIndex: 0,
    explanation: "Java 5 introduced static imports using the syntax `import static package.ClassName.staticMember;` (or `.*`). This permits static members (methods and constants) to be referenced directly by name without qualifying with the class name.",
    takeaway: "Static import syntax is import static package.ClassName.member;."
  },
  // pf-032: Valid Java Identifiers
  {
    subtopic: "Java Identifier Syntax Rules",
    difficulty: "Easy",
    pattern: "TCS NQT / Wipro",
    question: "Which of the following is a completely LEGAL identifier name in Java?",
    code: "",
    options: [
      "$dollar_123",
      "123dollar",
      "goto",
      "total-amount"
    ],
    correctIndex: 0,
    explanation: "In Java, identifiers may contain letters, currency symbols (`$`), underscores (`_`), and digits. However, they CANNOT begin with a digit (`123dollar` is invalid), cannot contain hyphens (`total-amount` is subtraction), and cannot be a reserved keyword (`goto` is a reserved word in Java). Thus `$dollar_123` is valid.",
    takeaway: "Java identifiers can start with a letter, $, or _, but never with a digit or use reserved words."
  },
  // pf-033: Reserved Keywords Not Used
  {
    subtopic: "Java Reserved Keywords Not in Use",
    difficulty: "Medium",
    pattern: "SCJP / Cognizant",
    question: "Which of the following pairs of words are reserved keywords in Java that currently have NO active implementation/functionality in the language?",
    code: "",
    options: [
      "const and goto",
      "true and false",
      "sizeof and typeof",
      "null and undefined"
    ],
    correctIndex: 0,
    explanation: "In Java, `const` and `goto` are reserved keywords from the original design to prevent programmers from using them, but they are not implemented in the language grammar and cannot be used in code. (Note: `true`, `false`, and `null` are boolean/null literals, not keywords).",
    takeaway: "const and goto are reserved keywords in Java that have no active functionality."
  },
  // pf-034: JIT Compilation Tiered System
  {
    subtopic: "JIT Compilation and Tiered Compilation",
    difficulty: "Hard",
    pattern: "Google / Amazon Screening",
    question: "What is the primary role of the JIT (Just-In-Time) compiler in HotSpot JVM?",
    code: "",
    options: [
      "It dynamically compiles frequently executed bytecode ('hot spots') into native machine code at runtime to achieve near-native performance",
      "It converts .java files to .class bytecode files during offline builds",
      "It verifies class bytecode safety before execution",
      "It manages heap memory allocation during garbage collection"
    ],
    correctIndex: 0,
    explanation: "The JVM execution engine begins by interpreting bytecode instruction-by-instruction. The JIT compiler monitors code execution to identify frequently called methods or loops ('hot spots') and compiles those bytecode sections directly into native machine instructions with advanced optimizations (inlining, loop unrolling), storing them in the Code Cache.",
    takeaway: "JIT converts frequently executed bytecode into native machine code at runtime for high performance."
  },
  // pf-035: Java Unicode Source Character Encoding
  {
    subtopic: "Java Unicode Escape Sequence Evaluation",
    difficulty: "Hard",
    pattern: "SCJP / Oracle",
    question: "What happens when compiling the following Java snippet containing a Unicode escape in a single-line comment?",
    code: "// Look at this URL: http://example.com/test?param=\\u000A System.out.println(\"Tricky!\");",
    options: [
      "The program prints \"Tricky!\" because \\u000A represents a newline character and is processed before comment stripping",
      "The entire line is treated as a comment and nothing is printed",
      "It throws a MalformedUnicodeException at compile time",
      "It fails compilation because comments cannot contain backslashes"
    ],
    correctIndex: 0,
    explanation: "In Java, Unicode escapes (`\\uXXXX`) are processed by the lexical analyzer *before* comments are stripped! `\\u000A` is the Unicode escape for newline (`\\n`). The compiler replaces `\\u000A` with a physical line break, causing `System.out.println(\"Tricky!\");` to appear on a brand new line outside the comment, which compiles and prints `Tricky!`.",
    takeaway: "Unicode escapes (\\uXXXX) are translated before comment parsing, making \\u000A split the line."
  },
  // pf-036: Java Classpath -cp Option
  {
    subtopic: "Java Classpath Search Order",
    difficulty: "Medium",
    pattern: "Accenture / Wipro",
    question: "When running `java -cp .:lib/* com.example.Main`, what does the `-cp` (or `-classpath`) option specify to the JVM?",
    code: "",
    options: [
      "The search path where the JVM ClassLoader looks for user-defined classes and packages",
      "The destination directory where compiled .class files should be saved",
      "The maximum heap memory allocated to the application",
      "The path to the C++ native DLL libraries"
    ],
    correctIndex: 0,
    explanation: "The `-cp` or `-classpath` flag tells the Application ClassLoader where to find `.class` files, directories, and JAR archives needed to execute the program. Here `.:lib/*` tells it to search the current directory `.` followed by all JARs in `lib/`.",
    takeaway: "Classpath specifies the directory and JAR locations where the JVM looks for classes."
  },
  // pf-037: Checked vs Unchecked Exceptions
  {
    subtopic: "Checked vs Unchecked Exception Hierarchy",
    difficulty: "Medium",
    pattern: "TCS NQT / Infosys",
    question: "In the Java exception hierarchy, which class is the superclass of all **unchecked exceptions** (exceptions that do not require mandatory try-catch or throws declarations)?",
    code: "",
    options: [
      "java.lang.RuntimeException",
      "java.lang.Exception",
      "java.lang.Throwable",
      "java.lang.Error"
    ],
    correctIndex: 0,
    explanation: "`RuntimeException` (and its subclasses, such as `NullPointerException`, `ArrayIndexOutOfBoundsException`, `ArithmeticException`) are unchecked exceptions. All subclasses of `Exception` that do NOT inherit from `RuntimeException` are checked exceptions (e.g., `IOException`, `SQLException`), requiring mandatory handling.",
    takeaway: "RuntimeException and its subclasses are unchecked; other Exception subclasses are checked."
  },
  // pf-038: Error vs Exception
  {
    subtopic: "Error vs Exception Severity",
    difficulty: "Medium",
    pattern: "Cognizant / Capgemini",
    question: "Which of the following is a subclass of `java.lang.Error` rather than `java.lang.Exception`?",
    code: "",
    options: [
      "OutOfMemoryError",
      "NullPointerException",
      "IllegalArgumentException",
      "ClassNotFoundException"
    ],
    correctIndex: 0,
    explanation: "`OutOfMemoryError` (along with `StackOverflowError`, `NoClassDefFoundError`, `VirtualMachineError`) is a direct subclass of `Error`. Errors represent severe hardware or system-level conditions from which an ordinary application is not expected to recover. The others are subclasses of `Exception`.",
    takeaway: "OutOfMemoryError extends Error; applications are not expected to catch or handle Errors."
  },
  // pf-039: Variable Shadowing in Local Scope
  {
    subtopic: "Variable Shadowing in Local Scope",
    difficulty: "Easy",
    pattern: "Wipro / TCS",
    question: "What is the output of the following Java program?",
    code: "public class Test {\n    static int x = 10;\n    public static void main(String[] args) {\n        int x = 20;\n        System.out.println(x + \" \" + Test.x);\n    }\n}",
    options: [
      "20 10",
      "10 20",
      "20 20",
      "Compilation error: duplicate variable x"
    ],
    correctIndex: 0,
    explanation: "A local variable declared inside a method shadows a class/static variable of the same name. Unqualified `x` resolves to the local variable (`20`). To access the shadowed static field, the class name qualifier `Test.x` must be used, which evaluates to `10`.",
    takeaway: "Local variables shadow class variables of the same name; access the class variable using ClassName.var."
  },
  // pf-040: Inner Class Access to Local Variables
  {
    subtopic: "Effectively Final Local Variables in Inner Classes",
    difficulty: "Hard",
    pattern: "Google / Amazon Screening",
    question: "Why does the code below fail to compile in Java?",
    code: "public class Test {\n    public void test() {\n        int count = 0;\n        Runnable r = new Runnable() {\n            public void run() {\n                System.out.println(count);\n            }\n        };\n        count = 5;\n        r.run();\n    }\n}",
    options: [
      "Compile-time error: local variable count accessed from within inner class must be final or effectively final",
      "Compile-time error: anonymous inner classes cannot access local variables",
      "Throws NullPointerException at runtime",
      "Prints 5"
    ],
    correctIndex: 0,
    explanation: "Local variables accessed by an anonymous inner class (or lambda) must be `final` or **effectively final** (never modified after initialization). Because `count = 5;` mutates `count`, it is no longer effectively final, causing a compilation error.",
    takeaway: "Local variables accessed inside inner classes or lambdas must be final or effectively final."
  },
  // pf-041: Two's Complement Integer Range Formula
  {
    subtopic: "Signed Two's Complement Bit Ranges",
    difficulty: "Medium",
    pattern: "GATE CS / TCS NQT",
    question: "For an `N`-bit signed two's complement integer in Java, what is the exact representable numeric range?",
    code: "",
    options: [
      "-2^(N-1) to 2^(N-1) - 1",
      "-2^N to 2^N - 1",
      "-(2^(N-1) - 1) to 2^(N-1) - 1",
      "0 to 2^N - 1"
    ],
    correctIndex: 0,
    explanation: "In two's complement representation, the most significant bit is the sign bit. For `N` bits, negative numbers extend from `-2^(N-1)` down to `-1`, zero uses the all-zeros pattern, and positive numbers reach `2^(N-1) - 1`. For example, 8-bit `byte` ranges from `-128` to `127`.",
    takeaway: "An N-bit two's complement signed integer ranges from -2^(N-1) to 2^(N-1) - 1."
  },
  // pf-042: Math.abs(Integer.MIN_VALUE) Trap
  {
    subtopic: "Math.abs on Integer.MIN_VALUE",
    difficulty: "Hard",
    pattern: "Google Screening / Top Tech",
    question: "What is the return value of `Math.abs(Integer.MIN_VALUE)` in Java?",
    code: "System.out.println(Math.abs(Integer.MIN_VALUE));",
    options: [
      "-2147483648 (Integer.MIN_VALUE, still negative!)",
      "2147483648",
      "0",
      "Throws an ArithmeticException"
    ],
    correctIndex: 0,
    explanation: "`Integer.MIN_VALUE` is `-2147483648`. Its true mathematical absolute value `+2147483648` exceeds `Integer.MAX_VALUE` (`2147483647`) by 1. In 32-bit two's complement signed integer arithmetic, negating `-2147483648` wraps around back to `-2147483648`. The JLS explicitly specifies that `Math.abs(Integer.MIN_VALUE)` returns `Integer.MIN_VALUE`.",
    takeaway: "Math.abs(Integer.MIN_VALUE) returns Integer.MIN_VALUE (negative) because 2147483648 overflows 32-bit int."
  },
  // pf-043: Java Memory Leak Root Causes
  {
    subtopic: "Java Memory Leak Root Causes",
    difficulty: "Hard",
    pattern: "Google / Amazon",
    question: "Which pattern is the most common cause of memory leaks in long-running Java enterprise applications?",
    code: "",
    options: [
      "Adding objects to static collections (e.g., static HashMap or List) without ever removing them",
      "Creating too many local variables inside short-lived methods",
      "Using System.gc() too frequently",
      "Declaring classes as public"
    ],
    correctIndex: 0,
    explanation: "Static variables are attached to loaded classes and remain active GC roots for the lifetime of the JVM. Objects added to static collections cannot be garbage-collected as long as the static collection holds a reference to them, resulting in gradual heap exhaustion (`OutOfMemoryError`).",
    takeaway: "Static collections holding object references without removal are a primary cause of Java memory leaks."
  },
  // pf-044: Finalize Method Deprecation
  {
    subtopic: "Object finalize() Deprecation",
    difficulty: "Medium",
    pattern: "Oracle Certified Professional",
    question: "Why has `finalize()` been deprecated in modern Java in favor of `try-with-resources` and `AutoCloseable`?",
    code: "",
    options: [
      "Finalizers are unpredictable, slow, can cause memory leaks, and prompt execution is never guaranteed by the JVM",
      "finalize() can only be called once every 24 hours",
      "finalize() cannot throw checked exceptions",
      "finalize() is supported only in 32-bit JVMs"
    ],
    correctIndex: 0,
    explanation: "The `finalize()` method offers no guarantee of timely execution (or any execution at all before process termination). It causes significant GC performance overhead, can resurrect dying objects unintentionally, and suppresses exceptions. Modern Java uses `AutoCloseable` with `try-with-resources`.",
    takeaway: "finalize() is deprecated due to unpredictable timing, performance overhead, and potential object resurrection."
  },
  // pf-045: Assert Keyword and Enablement
  {
    subtopic: "Assert Keyword and -ea Flag",
    difficulty: "Medium",
    pattern: "SCJP / Infosys",
    question: "Under what condition will the assertion `assert x > 0 : \"Invalid x\";` throw an `AssertionError` at runtime?",
    code: "int x = -5;\nassert x > 0 : \"Invalid x\";",
    options: [
      "Only when assertions are explicitly enabled at runtime via the -ea (or -enableassertions) JVM flag and x <= 0",
      "Always, whenever x <= 0, regardless of JVM flags",
      "Only during compilation",
      "Never; assert is deprecated in Java"
    ],
    correctIndex: 0,
    explanation: "By default, the JVM disables assertion checking for performance. `assert` statements are completely ignored at runtime unless the application is explicitly launched with the `-ea` (or `-enableassertions`) flag.",
    takeaway: "Assertions are disabled by default; they evaluate and throw AssertionError only when -ea is enabled."
  },
  // pf-046: Native Method Keyword
  {
    subtopic: "Native Keyword and JNI",
    difficulty: "Medium",
    pattern: "Cognizant / Accenture",
    question: "What does the `native` modifier indicate when declared on a Java method?",
    code: "public native int getProcessId();",
    options: [
      "The method is implemented in platform-dependent native code (such as C or C++) via the Java Native Interface (JNI) and has no Java body",
      "The method can run only on bare-metal hardware without a JVM",
      "The method cannot be called by other threads",
      "The method compiles directly to bytecode without verification"
    ],
    correctIndex: 0,
    explanation: "The `native` keyword signals that the method implementation is written in a native language (like C or C++) and linked via JNI (Java Native Interface). Native method declarations end with a semicolon `;` and have no body `{}` in Java.",
    takeaway: "native methods are implemented in C/C++ via JNI and have no body in Java code."
  },
  // pf-047: Multiple Source File Classes Output
  {
    subtopic: "Class Files Output per Source File",
    difficulty: "Easy",
    pattern: "TCS NQT / Wipro",
    question: "If a single file `Main.java` contains three top-level classes (`Main`, `Helper`, and `Data`), how many `.class` files are produced after compiling with `javac Main.java`?",
    code: "",
    options: [
      "Exactly 3 separate .class files: Main.class, Helper.class, and Data.class",
      "Only 1 file named Main.class containing all three classes",
      "A single archive file named Main.jar",
      "Compilation error: multiple classes cannot be in one file"
    ],
    correctIndex: 0,
    explanation: "The `javac` compiler generates exactly one separate `.class` file for EVERY class defined in the compilation unit, including non-public classes, inner classes, and anonymous classes (`Main$1.class`). Hence 3 `.class` files are generated.",
    takeaway: "javac generates a distinct .class file for every class defined, regardless of source file boundaries."
  },
  // pf-048: Bytecode Verifier Role
  {
    subtopic: "Bytecode Verifier Security Role",
    difficulty: "Medium",
    pattern: "GATE CS / Google",
    question: "What is the primary security objective of the JVM Bytecode Verifier?",
    code: "",
    options: [
      "To inspect loaded bytecode ensuring it does not violate Java type safety, cause stack overflows/underflows, or forge memory pointers",
      "To encrypt .class files on disk using AES",
      "To check user login credentials before running",
      "To convert 32-bit bytecode into 64-bit bytecode"
    ],
    correctIndex: 0,
    explanation: "The Bytecode Verifier is a core component of JVM security. It analyzes the bytecode instructions to verify that code adheres to JVM specifications: operand stack does not overflow/underflow, variable types are properly matched, access rules are respected, and no direct illegal memory pointer arithmetic is attempted.",
    takeaway: "The Bytecode Verifier guarantees type safety, valid stack operations, and pointer integrity before execution."
  },
  // pf-049: Instance Initializer Execution Count
  {
    subtopic: "Instance Initializer Execution Frequency",
    difficulty: "Easy",
    pattern: "Infosys / Capgemini",
    question: "How many times does an instance initializer block `{ ... }` execute in a class?",
    code: "public class Counter {\n    {\n        System.out.print(\"Init \");\n    }\n    public static void main(String[] args) {\n        Counter c1 = new Counter();\n        Counter c2 = new Counter();\n        Counter c3 = new Counter();\n    }\n}",
    options: [
      "Every time a new instance of the class is constructed (3 times)",
      "Only once when the class is loaded (1 time)",
      "0 times because it is not inside a method",
      "Once per static method call"
    ],
    correctIndex: 0,
    explanation: "An instance initializer block `{ ... }` runs every single time a new object instance is created, immediately before the constructor body executes. Because 3 instances are created, it executes 3 times, printing `\"Init Init Init \"`.",
    takeaway: "Instance initializer blocks execute once per new object instantiation, before constructor execution."
  },
  // pf-050: ClassLoader Bootstrap Implementation
  {
    subtopic: "Bootstrap ClassLoader Characteristics",
    difficulty: "Hard",
    pattern: "Google / Amazon Screening",
    question: "What is returned when you call `String.class.getClassLoader()` in Java, and why?",
    code: "System.out.println(String.class.getClassLoader());",
    options: [
      "null, because core system classes are loaded by the Bootstrap ClassLoader, which is written in native C/C++ code and has no Java Object representation",
      "An instance of ApplicationClassLoader",
      "An instance of PlatformClassLoader",
      "Throws a SecurityException"
    ],
    correctIndex: 0,
    explanation: "Core Java runtime classes (like `String`, `Object`, `Integer`) are loaded by the **Bootstrap ClassLoader**. In HotSpot JVM, the Bootstrap ClassLoader is part of the native C++ JVM core rather than a Java object, so `String.class.getClassLoader()` returns `null`.",
    takeaway: "Bootstrap ClassLoader is implemented in native code; calling getClassLoader() on core classes returns null."
  }
];

console.log("PF-1 Generated question count:", qData.length);

// Balance check
const diffCounts = { Easy: 0, Medium: 0, Hard: 0 };
const idxCounts = [0, 0, 0, 0];
qData.forEach(q => {
  diffCounts[q.difficulty]++;
  idxCounts[q.correctIndex]++;
});
console.log("Diff:", diffCounts, "Idx:", idxCounts);

// Set IDs
qData.forEach((q, i) => {
  q.id = `pf-${String(i + 1).padStart(3, "0")}`;
  q.topic = "Programming Fundamentals";
  q.topicSlug = "programming-fundamentals";
  q.language = "Java";
  q.questionType = q.code ? "Output Tracing" : "Conceptual Trap";
});

fs.writeFileSync(path.join(chunksDir, "programming-fundamentals-1.json"), JSON.stringify(qData, null, 2), "utf8");
console.log("Saved programming-fundamentals-1.json successfully.");
