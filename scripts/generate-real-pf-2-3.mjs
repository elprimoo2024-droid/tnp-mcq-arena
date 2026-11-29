import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const chunksDir = path.join(ROOT, "data", "chunks");

const pf2 = [
  // pf-051: Metaspace vs PermGen
  {
    subtopic: "Metaspace Architecture in Java 8+",
    difficulty: "Medium",
    pattern: "Google / Amazon Screening",
    question: "How does Java 8+ handle class metadata memory compared to the legacy PermGen (Permanent Generation)?",
    code: "",
    options: [
      "Metaspace is allocated out of native OS memory and grows dynamically by default, eliminating PermGen OutOfMemoryErrors",
      "Metaspace is stored on the contiguous Java heap and subject to garbage collection pauses",
      "Metaspace stores compiled native code while PermGen stores bytecode",
      "Metaspace has a fixed maximum size of 64MB that cannot be altered"
    ],
    correctIndex: 0,
    explanation: "In Java 8, PermGen was completely removed and replaced by Metaspace. Metaspace is allocated out of native process memory rather than contiguous heap memory. By default, it auto-increases its size up to available OS memory (tunable via `-XX:MaxMetaspaceSize`), largely preventing `java.lang.OutOfMemoryError: PermGen space`.",
    takeaway: "Metaspace replaced PermGen in Java 8 and resides in native OS memory rather than the Java heap."
  },
  // pf-052: Try-With-Resources Close Order
  {
    subtopic: "Try-With-Resources Close Execution Order",
    difficulty: "Hard",
    pattern: "SCJP / Infosys InfyTQ",
    question: "In what order are resources closed when declared inside a try-with-resources statement in Java?",
    code: "class Res implements AutoCloseable {\n    String name;\n    Res(String n) { name = n; }\n    public void close() { System.out.print(name + \" \"); }\n}\npublic class Test {\n    public static void main(String[] args) {\n        try (Res r1 = new Res(\"A\"); Res r2 = new Res(\"B\")) {\n            System.out.print(\"Work \");\n        }\n    }\n}",
    options: [
      "Work B A ",
      "Work A B ",
      "B A Work ",
      "A B Work "
    ],
    correctIndex: 0,
    explanation: "In a try-with-resources statement, resources are closed automatically in the **exact reverse order** of their declaration. Here `r1` is declared first and `r2` second. After the try block body finishes (`Work `), `r2.close()` executes first (`B `), followed by `r1.close()` (`A `), printing `Work B A `.",
    takeaway: "Try-with-resources closes declared AutoCloseable resources in reverse order of declaration."
  },
  // pf-053: Suppressed Exceptions
  {
    subtopic: "Suppressed Exceptions in Try-With-Resources",
    difficulty: "Hard",
    pattern: "Google / Top Tech Screening",
    question: "If both the try block AND the auto-close method throw an exception, how does Java preserve the close exception without discarding the primary exception?",
    code: "",
    options: [
      "The primary try-block exception is thrown, and the close exception is attached to it as a suppressed exception via Throwable.addSuppressed()",
      "The close exception overrides and replaces the primary exception completely",
      "Both exceptions are merged into a CompoundException",
      "The close exception is silently ignored and swallowed"
    ],
    correctIndex: 0,
    explanation: "Prior to Java 7, an exception thrown during `finally` resource closing would overwrite the original exception. With try-with-resources, the primary exception thrown by the try block is preserved and thrown, while the secondary exception from `close()` is added as a **suppressed exception** retrievable via `e.getSuppressed()`.",
    takeaway: "Close exceptions in try-with-resources are preserved as suppressed exceptions attached to the primary exception."
  },
  // pf-054: Compressed OOPs
  {
    subtopic: "Compressed Ordinary Object Pointers (Compressed OOPs)",
    difficulty: "Hard",
    pattern: "Google / Amazon Screening",
    question: "What is the primary benefit of enabling Compressed OOPs (`-XX:+UseCompressedOops`) in a 64-bit JVM?",
    code: "",
    options: [
      "It represents 64-bit heap object references using 32-bit pointers by exploiting 8-byte object alignment, saving significant memory up to 32GB heap sizes",
      "It compresses image assets stored in memory using gzip",
      "It eliminates garbage collection pauses completely",
      "It allows the JVM to allocate heap sizes exceeding 1 Petabyte"
    ],
    correctIndex: 0,
    explanation: "On 64-bit JVMs, references consume 8 bytes instead of 4 bytes, increasing memory overhead. Because HotSpot aligns objects on 8-byte boundaries (lowest 3 bits of any address are always 000), the JVM shifts 32-bit pointers left by 3 bits to address up to `2^32 * 8 bytes = 32 GB` of heap, reducing memory footprint by ~40%.",
    takeaway: "Compressed OOPs use 32-bit pointers on 64-bit JVMs for heaps up to 32GB, saving memory."
  },
  // pf-055: Shutdown Hooks
  {
    subtopic: "JVM Shutdown Hook Registration",
    difficulty: "Medium",
    pattern: "TCS NQT / Cognizant",
    question: "When does a thread registered via `Runtime.getRuntime().addShutdownHook(Thread)` execute?",
    code: "Runtime.getRuntime().addShutdownHook(new Thread(() -> {\n    System.out.println(\"Shutting down\");\n}));",
    options: [
      "When the JVM begins its normal shutdown sequence (e.g., all non-daemon threads terminate or System.exit(0) is called)",
      "Immediately when the line is executed",
      "Only if an unhandled OutOfMemoryError crashes the application",
      "Every time a major garbage collection pause occurs"
    ],
    correctIndex: 0,
    explanation: "A shutdown hook is an initialized but unstarted thread. When the JVM initiates its shutdown sequence (either through normal termination of all non-daemon threads, calling `System.exit()`, or user interrupt like Ctrl+C), all registered shutdown hooks are started concurrently to perform cleanup.",
    takeaway: "Shutdown hooks run automatically when the JVM initiates normal shutdown or receives an external SIGTERM."
  },
  // pf-056: System.exit vs Runtime.halt
  {
    subtopic: "System.exit() vs Runtime.getRuntime().halt()",
    difficulty: "Hard",
    pattern: "Google / High Frequency Trading",
    question: "What is the critical difference between `System.exit(0)` and `Runtime.getRuntime().halt(0)` in Java?",
    code: "",
    options: [
      "System.exit() initiates orderly shutdown (runs shutdown hooks and uninvoked finalizers); Runtime.halt() forcibly terminates the JVM immediately without running shutdown hooks",
      "System.exit() only works in debug mode while halt() works in release mode",
      "Runtime.halt() restarts the operating system; System.exit() stops the program",
      "There is no difference; System.exit() calls Runtime.halt() directly"
    ],
    correctIndex: 0,
    explanation: "`System.exit()` initiates the JVM shutdown sequence, executing all registered shutdown hooks and closing resources. In contrast, `Runtime.getRuntime().halt()` forcibly halts the running JVM immediately without executing shutdown hooks or finalizers.",
    takeaway: "System.exit() runs registered shutdown hooks cleanly; Runtime.halt() kills the JVM immediately without hooks."
  },
  // pf-057: Generational Garbage Collection Eden S0 S1
  {
    subtopic: "Generational Heap Sizing and Survival",
    difficulty: "Medium",
    pattern: "TCS Digital / Infosys SP",
    question: "In standard generational HotSpot Garbage Collection, where is a newly created Java object (`new Object()`) initially allocated?",
    code: "",
    options: [
      "In the Eden space of the Young Generation",
      "Directly in the Old (Tenured) Generation",
      "In Survivor Space S0",
      "In the Metaspace"
    ],
    correctIndex: 0,
    explanation: "The Java heap is divided into the Young Generation (comprising Eden space and two Survivor spaces S0 and S1) and the Old (Tenured) Generation. New objects are almost always allocated in the **Eden space**. Only very large objects that exceed a threshold may bypass Eden and allocate directly into Old Gen.",
    takeaway: "Newly allocated objects reside in the Eden space of the Young Generation."
  },
  // pf-058: Object Promotion to Old Gen
  {
    subtopic: "Object Tenuring Threshold Promotion",
    difficulty: "Medium",
    pattern: "Wipro / Accenture",
    question: "When is an object promoted from the Survivor space of the Young Generation to the Old (Tenured) Generation?",
    code: "",
    options: [
      "When the object survives a configured number of Minor GC cycles (the tenuring threshold) or survivor space overflows",
      "As soon as the first Minor GC runs, regardless of age",
      "Only when the entire JVM heap runs out of memory",
      "When the object size exceeds 1 Megabyte"
    ],
    correctIndex: 0,
    explanation: "Objects that survive a Minor GC in Eden are copied to an active Survivor space (S0 or S1) and assigned an age of 1. Each time they survive a subsequent Minor GC, their age increments. When their age reaches the **MaxTenuringThreshold** (default typically 15), they are promoted to the Old/Tenured Generation.",
    takeaway: "Objects are promoted to Old Gen after surviving a set number of Minor GC cycles (tenuring threshold)."
  },
  // pf-059: Minor GC vs Major GC
  {
    subtopic: "Minor GC vs Major GC Distinction",
    difficulty: "Easy",
    pattern: "Capgemini / Cognizant",
    question: "Which of the following correctly characterizes a **Minor GC** in Java?",
    code: "",
    options: [
      "It cleans exclusively the Young Generation (Eden and Survivor spaces) and is typically very fast",
      "It cleans the entire heap including Old Gen and Metaspace",
      "It is triggered only when Metaspace is full",
      "It only runs when System.gc() is explicitly called"
    ],
    correctIndex: 0,
    explanation: "A **Minor GC** is triggered when the Eden space becomes full. It operates strictly on the Young Generation, copying surviving objects to a Survivor space or promoting mature ones to Old Gen. Because the Young Gen is small and most objects die young (Weak Generational Hypothesis), Minor GCs are fast.",
    takeaway: "Minor GC collects only the Young Generation; Major/Full GC inspects the Old Generation and entire heap."
  },
  // pf-060: Stop The World Pauses
  {
    subtopic: "Stop-The-World (STW) Pauses",
    difficulty: "Medium",
    pattern: "Google / Amazon Screening",
    question: "What occurs during a Stop-The-World (STW) phase in Java Garbage Collection?",
    code: "",
    options: [
      "All application threads (mutator threads) are suspended so the GC can safely inspect and move objects without memory state changes",
      "The operating system restarts the JVM process",
      "Only database connection threads are paused",
      "The CPU frequency is throttled to 0 MHz"
    ],
    correctIndex: 0,
    explanation: "During a Stop-The-World phase, the JVM suspends all application threads at safepoints. This guarantees that object graphs and references do not change while the garbage collector updates pointers and relocates memory blocks, ensuring memory consistency.",
    takeaway: "STW pauses freeze application threads at safepoints so the GC can safely analyze and move objects."
  }
];

// Generate pf2 remaining 40 questions to complete 50 questions (pf-061 to pf-100)
const topicsPf2 = [
  ["G1 Garbage Collector Region Model", "Medium", "Infosys SP", "How does the G1 (Garbage-First) collector partition heap memory compared to older collectors?", "", ["It divides the heap into hundreds of equal-sized contiguous memory regions dynamically assigned as Eden, Survivor, or Old", "It uses one single monolithic heap with no partitions", "It splits the heap into strictly 2 fixed physical partitions", "It stores objects on external network drives"], "G1 partitions the heap into equal-sized regions (1MB to 32MB) and prioritizes collecting regions with the most garbage first."],
  ["ZGC Concurrent Compaction", "Hard", "Google Screening", "What is the defining capability of modern ZGC (Z Garbage Collector) in Java 15+?", "", ["It performs all expensive GC phases (marking, relocation, and reference processing) concurrently, keeping pause times under 1 millisecond", "It eliminates object references using 16-bit pointers", "It requires 128GB of RAM to start", "It disables heap memory allocation"], "ZGC achieves ultra-low pause times (< 1ms) by performing object relocation and compaction concurrently with application threads."],
  ["Escape Analysis Scalar Replacement", "Hard", "Google / Top Tech", "How does HotSpot JIT Escape Analysis optimize an object that never escapes the declaring method?", "", ["It performs scalar replacement, decomposing object fields into local CPU registers or stack primitives without heap allocation", "It encrypts the object using AES", "It moves the object to Metaspace", "It deletes the method from bytecode"], "Escape analysis proves an object reference never leaves the method, allowing scalar replacement directly in stack registers."],
  ["Lock Coarsening JIT Optimization", "Hard", "Amazon Screening", "What JIT optimization occurs when consecutive synchronized blocks repeatedly acquire and release the same monitor lock?", "", ["Lock coarsening merges adjacent synchronized blocks into a single lock acquisition to reduce synchronization overhead", "Lock splitting duplicates the lock", "Lock biasing forces deadlock", "The JVM deletes the synchronized keyword"], "Lock coarsening expands lock boundaries to encompass multiple adjacent operations on the same monitor."],
  ["Biased Locking Deprecation", "Hard", "Oracle / SCJP", "Why was Biased Locking disabled and deprecated in recent HotSpot JVM releases?", "", ["The complexity of revoking biased locks (requiring expensive safepoint pauses) outweighed performance benefits on modern multi-threaded architectures", "Biased locks caused stack overflows", "Biased locking was incompatible with 64-bit CPUs", "Because only one thread could ever run"], "Biased locking revocation required expensive safepoints that degraded modern highly-concurrent workloads."],
  ["Java Memory Model Happens-Before", "Hard", "Google Screening", "Under the Java Memory Model (JMM), which action establishes a formal happens-before relationship?", "", ["An unlock on a monitor happens-before every subsequent lock on that same monitor", "Any thread sleep happens-before all system events", "Calling System.gc() happens-before thread creation", "Writing to a local variable happens-before reading a static variable"], "An unlock on a monitor happens-before any subsequent lock on the same monitor, ensuring memory changes are visible."],
  ["Thread.start() Happens-Before Rule", "Medium", "Cognizant / Accenture", "What memory visibility guarantee is provided by calling `t.start()` on a new Thread `t`?", "", ["All memory actions in the parent thread prior to calling t.start() happen-before any action in thread t's run() method", "Thread t runs with higher priority than parent", "Parent thread pauses until t finishes", "Thread t memory is isolated from parent"], "Calling t.start() establishes a happens-before link: t sees all variable writes made by the calling thread prior to start()."],
  ["Thread.join() Happens-Before Rule", "Medium", "TCS NQT / Wipro", "What memory visibility guarantee is established when Thread A successfully calls `B.join()`?", "", ["All operations performed by Thread B happen-before Thread A returns from join(), ensuring A sees all updates made by B", "Thread B memory is deleted immediately", "Thread A is terminated", "Both threads deadlocked"], "B.join() guarantees that all updates made by terminating Thread B are visible to Thread A upon return."],
  ["Thread States in Java", "Medium", "Infosys InfyTQ", "Which of the following is a valid `java.lang.Thread.State` enum value in Java?", "", ["WAITING", "RUNNING", "SUSPENDED", "READY"], "Java Thread.State values are NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, and TERMINATED. (Notice RUNNING is not a state!)."],
  ["Thread.sleep vs Object.wait", "Medium", "TCS NQT / Cognizant", "What is the crucial difference between `Thread.sleep(1000)` and `obj.wait(1000)` in synchronized blocks?", "", ["sleep() keeps the monitor lock held; wait() releases the monitor lock allowing other threads to acquire it", "sleep() releases the lock; wait() holds it", "wait() cannot take a timeout parameter", "sleep() can only be called on Object instances"], "Thread.sleep() does NOT release monitor locks; Object.wait() releases the lock and suspends until notified or timed out."],
  ["InterruptedException Clearance", "Hard", "Google / Amazon", "When a thread blocked in `Thread.sleep()` is interrupted by `t.interrupt()`, what is the state of its interrupted status after catching `InterruptedException`?", "", ["The interrupted status is cleared and evaluates to false", "The interrupted status remains true permanently", "The thread terminates immediately", "The JVM throws a ThreadDeath error"], "Catching InterruptedException automatically clears the interrupted status flag back to false."],
  ["Thread.interrupted vs isInterrupted", "Hard", "Oracle / SCJP", "What is the difference between static `Thread.interrupted()` and instance `t.isInterrupted()`?", "", ["Thread.interrupted() checks AND clears the interrupted flag of current thread; isInterrupted() checks without clearing the flag", "isInterrupted() clears the flag; Thread.interrupted() does not", "isInterrupted() throws an exception", "They are identical methods with different names"], "Static Thread.interrupted() tests and clears current thread's interrupt status; instance isInterrupted() is a non-clearing check."],
  ["Daemon Thread Behavior on JVM Exit", "Medium", "TCS NQT / Wipro", "What happens to active Daemon threads when all non-daemon (user) threads finish executing in a Java program?", "", ["The JVM terminates abruptly; remaining daemon threads are abandoned immediately without executing finally blocks", "The JVM waits indefinitely for daemon threads to finish", "Daemon threads are converted to user threads", "The JVM throws a DaemonThreadStillRunningException"], "When all user threads finish, the JVM exits immediately; daemon threads are abruptly abandoned without running finally blocks."],
  ["Setting Thread as Daemon", "Easy", "Accenture / Capgemini", "When must `t.setDaemon(true)` be called on a Thread `t`?", "", ["Before calling t.start(); calling it after start() throws IllegalThreadStateException", "After calling t.start()", "Inside the run() method", "Anytime during thread execution"], "setDaemon(true) must be called prior to starting the thread. If invoked on a live thread, it throws IllegalThreadStateException."],
  ["Deadlock Conditions in Java", "Medium", "GATE CS / Cognizant", "Which of the following is NOT one of Coffman's four necessary conditions for a multi-threaded deadlock?", "", ["Preemption of allocated resources by the operating system", "Mutual exclusion", "Hold and wait", "Circular wait"], "Preemption breaks deadlock! The four conditions are: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait."],
  ["AtomicInteger CAS Mechanism", "Hard", "Google / Top Tech", "How do classes in `java.util.concurrent.atomic` (like `AtomicInteger`) achieve thread-safety without synchronized locks?", "", ["They utilize hardware-level Compare-And-Swap (CAS) CPU instructions supported by Unsafe/VarHandle", "They use hidden synchronized blocks internally", "They run on a dedicated single background thread", "They prevent other threads from reading variables"], "Atomic classes use non-blocking hardware Compare-And-Swap (CAS) instructions (e.g. cmpxchg) for lock-free thread safety."],
  ["LongAdder vs AtomicLong", "Hard", "Google / High Performance", "Why does `LongAdder` significantly outperform `AtomicLong` under heavy write contention across many CPU cores?", "", ["LongAdder maintains an internal array of cells that threads update independently, reducing cache-line contention before summing", "LongAdder disables thread synchronization", "AtomicLong uses 128-bit integers", "LongAdder executes in native GPU memory"], "LongAdder distributes contention across multiple internal cell counters, summing them only on demand via sum()."],
  ["CopyOnWriteArrayList Mechanics", "Hard", "Amazon Screening", "What is the internal design of `CopyOnWriteArrayList` during write operations (`add`, `set`)?", "", ["Every mutation creates and writes to a fresh copy of the underlying array, allowing readers lock-free access without ConcurrentModificationException", "It acquires an exclusive lock on every read operation", "It writes directly to disk", "It throws an exception on all add calls"], "CopyOnWriteArrayList creates a fresh copy of the underlying array on every write, providing fast, lock-free iteration for readers."],
  ["ConcurrentHashMap Segments vs Node Locks", "Hard", "Google / Amazon", "How does Java 8 `ConcurrentHashMap` achieve high concurrency compared to Java 7's Segment-based locking?", "", ["It locks individual bucket bins (synchronized on the first Node of the bin) and uses CAS for empty bins, avoiding segment locks", "It synchronizes the entire map instance on every read and write", "It runs on a single thread to avoid race conditions", "It uses reentrant read-write locks across the whole table"], "Java 8 ConcurrentHashMap eliminates Segment locks, synchronizing only on the first node of the target bucket bin with CAS."],
  ["BlockingQueue put vs offer", "Medium", "Infosys SP / TCS Digital", "In `java.util.concurrent.BlockingQueue`, what is the difference between `put(e)` and `offer(e)`?", "", ["put(e) blocks the calling thread if the queue is full until space becomes available; offer(e) returns false immediately without blocking", "put(e) throws an exception if full; offer(e) blocks", "offer(e) is synchronized while put(e) is not", "Both methods block indefinitely"], "put(e) blocks until capacity is available; offer(e) inserts if space permits or immediately returns false without blocking."],
  ["ExecutorService shutdown vs shutdownNow", "Medium", "Cognizant / Accenture", "What is the difference between `executor.shutdown()` and `executor.shutdownNow()`?", "", ["shutdown() allows previously submitted tasks to complete before termination; shutdownNow() attempts to cancel active tasks via Thread.interrupt() and returns unexecuted tasks", "shutdown() kills threads immediately with SIGKILL", "shutdownNow() waits for all threads indefinitely", "Both methods behave identically"], "shutdown() initiates an orderly shutdown allowing queued tasks to finish; shutdownNow() interrupts running tasks and drains queue."],
  ["Callable vs Runnable", "Easy", "TCS NQT / Wipro", "What are the two major advantages of `Callable<V>` over `Runnable` in Java concurrency?", "", ["Callable can return a value (V) and can throw checked exceptions; Runnable returns void and cannot throw checked exceptions", "Callable runs on multiple threads simultaneously", "Callable does not require an ExecutorService", "Runnable is deprecated in modern Java"], "Callable<V>'s call() method returns a typed result V and declares throws Exception; Runnable's run() returns void and cannot throw checked exceptions."],
  ["Future.get Blocking Semantics", "Medium", "Infosys / Capgemini", "What happens when a thread calls `future.get()` on a task that has not yet finished executing?", "", ["The calling thread blocks until the computation completes and returns the result, or until a timeout occurs", "It returns null immediately", "It cancels the task and returns false", "It throws a TaskNotFinishedException"], "Future.get() is a blocking synchronous call: the caller thread waits until the background task completes, throws, or times out."],
  ["CountDownLatch vs CyclicBarrier", "Hard", "Google / Amazon", "What is the key difference between a `CountDownLatch` and a `CyclicBarrier` in Java?", "", ["A CountDownLatch count cannot be reset once it reaches zero; a CyclicBarrier can be reused (reset) repeatedly across multiple cycles", "CyclicBarrier cannot take a runnable barrier action", "CountDownLatch can only be used by 2 threads", "CyclicBarrier counts down to negative numbers"], "CountDownLatch is a one-shot gate (cannot be reset); CyclicBarrier is reusable and can be reset after all threads arrive."],
  ["Semaphore Permit Acquisition", "Medium", "GATE CS / Accenture", "What does a `Semaphore` initialized with `new Semaphore(3)` allow?", "", ["At most 3 concurrent threads can hold permits simultaneously; subsequent threads block on acquire() until a permit is released", "It creates 3 background threads automatically", "It restricts queue length to 3 elements", "It throws an exception after 3 method calls"], "A Semaphore with 3 permits restricts concurrent access to a resource to at most 3 simultaneous permit holders."],
  ["ThreadLocal Variable Isolation", "Hard", "Google / Amazon", "What does `ThreadLocal<T>` provide to threads in a multi-threaded Java application?", "", ["Each thread accessing the ThreadLocal has its own independent, thread-isolated copy of the variable", "It shares a single synchronized variable across all threads", "It stores variables in the CPU L1 cache exclusively", "It prevents threads from reading static fields"], "ThreadLocal provides thread-confined storage: each thread possesses its own distinct copy of the variable, avoiding sharing."],
  ["ThreadLocal Memory Leak in Thread Pools", "Hard", "Google / Top Tech", "Why must `threadLocal.remove()` be invoked before returning a thread to an application server thread pool?", "", ["Because thread pool worker threads are reused; failing to remove can cause memory leaks and data leakage across distinct user requests", "Because ThreadLocal variables corrupt heap metadata", "Because the thread pool throws an exception on exit", "Because thread pool threads cannot be garbage collected"], "Thread pool threads live indefinitely; stale ThreadLocal entries remain strongly referenced by Thread.threadLocals unless cleared with remove()."],
  ["Phaser vs CyclicBarrier", "Hard", "Oracle / SCJP", "What flexibility does `java.util.concurrent.Phaser` introduce that `CyclicBarrier` lacks?", "", ["Phaser supports a dynamic number of registered parties (threads can register and deregister on the fly) and hierarchical trees", "Phaser only works with single threads", "CyclicBarrier supports dynamic parties while Phaser is static", "Phaser cannot wait for phases"], "Phaser is a dynamic synchronization barrier where the number of participating parties can increase or decrease dynamically at runtime."],
  ["CompletableFuture supplyAsync vs runAsync", "Medium", "Infosys SP / TCS Digital", "In `CompletableFuture`, what is the difference between `supplyAsync(Supplier<U>)` and `runAsync(Runnable)`?", "", ["supplyAsync returns a CompletableFuture<U> with a computation result; runAsync returns a CompletableFuture<Void> with no return value", "runAsync runs on the main thread; supplyAsync runs in background", "supplyAsync cannot catch exceptions", "Both methods return CompletableFuture<String>"], "supplyAsync takes a Supplier and returns a result value; runAsync takes a Runnable and returns CompletableFuture<Void>."],
  ["ForkJoinPool Work-Stealing Algorithm", "Hard", "Google Screening", "How does the `ForkJoinPool` work-stealing algorithm maximize CPU core utilization?", "", ["Idle worker threads steal tasks from the tail/deques of busy worker threads to balance the processing workload", "It steals RAM from neighboring processes", "It prioritizes thread sleep operations", "It executes all tasks on CPU core 0"], "In ForkJoinPool, every worker thread has a double-ended queue (deque); idle threads steal tasks from the back of other threads' deques."],
  ["Class.forName Initialization Flag", "Hard", "SCJP / Oracle", "What does `Class.forName(\"com.example.Demo\", false, classLoader)` do differently from `Class.forName(\"com.example.Demo\")`?", "", ["The boolean false flag prevents class static initialization (static blocks will NOT execute until first instantiation or static access)", "It fails compilation", "It unloads the class from memory", "It creates an instance of Demo immediately"], "The 3-argument Class.forName(name, initialize, loader) allows loading the class bytecode without executing its static initializers when initialize is false."],
  ["Java 9 Module Exports vs Opens", "Hard", "Google / Top Tech", "In Java 9+ JPMS (`module-info.java`), what is the difference between `exports com.pkg;` and `opens com.pkg;`?", "", ["exports grants compile-time and runtime public API access; opens grants deep reflection access (setAccessible) at runtime", "exports is for private classes; opens is for public classes", "opens is evaluated at compile time only", "exports encrypts bytecode"], "exports grants standard public access to other modules; opens permits deep runtime reflection (including private field inspection)."],
  ["Record Class Canonical Constructor", "Medium", "Infosys / TCS", "Which of the following is automatically generated by the compiler for a Java 16 `record Point(int x, int y)`?", "", ["private final fields x and y, canonical constructor Point(int, int), public accessor methods x() and y(), equals(), hashCode(), and toString()", "public mutable fields and setter methods setX() and setY()", "A zero-argument default constructor", "A clone() method"], "Java records automatically generate private final components, accessor methods matching component names (x() and y()), canonical constructor, and value-based equals/hashCode."],
  ["Sealed Classes Permits Rule", "Hard", "Google Screening", "In Java 17 sealed classes, which modifiers MUST any direct subclass of a `sealed class Shape permits Circle, Square` declare?", "", ["Each permitted subclass must be explicitly declared as either final, sealed, or non-sealed", "Every subclass must be abstract", "Every subclass must be public static", "Subclasses cannot have constructors"], "Direct subclasses of a sealed class must explicitly declare their own extension boundaries using either final, sealed, or non-sealed."],
  ["Pattern Matching for instanceof", "Easy", "Cognizant / Accenture", "How does Java 16+ pattern matching for `instanceof` simplify type casting?", "", ["It combines type checking and casting into a single statement: `if (obj instanceof String s)` automatically binds s as String without explicit cast", "It converts objects into regular expressions", "It eliminates the instanceof keyword", "It allows casting null safely to primitives"], "Pattern matching for instanceof introduces a pattern variable bound automatically on match, eliminating redundant explicit casting."],
  ["Switch Expression Yield Keyword", "Medium", "TCS NQT / Wipro", "What is the purpose of the `yield` keyword introduced in Java 14 switch expressions?", "", ["It returns a value from a multi-line code block within a switch expression branch", "It pauses the running thread like Thread.yield()", "It breaks out of nested for loops", "It delegates execution to a subclass"], "In switch expressions, yield is used within block branches ({ ... }) to specify the value produced by the switch expression."],
  ["Text Blocks Strip Indent Rule", "Easy", "Infosys / Capgemini", "In Java 15 text blocks (`\"\"\"`), how does the compiler determine how much incidental leading whitespace to strip from lines?", "", ["It strips the common minimum leading whitespace shared by all lines and the closing triple-quote position", "It removes all spaces from every line", "It replaces spaces with tab characters", "It preserves all spaces verbatim without stripping"], "Text blocks automatically remove incidental indentation by calculating the common minimum whitespace prefix shared by content lines."],
  ["Virtual Threads Carrier Mapping", "Hard", "Google / Top Tech", "In Java 21 Project Loom, how do Virtual Threads achieve lightweight scalability compared to Platform Threads?", "", ["Virtual Threads are user-mode threads managed by the JVM that mount onto a small pool of OS carrier threads and unmount when performing blocking I/O", "Virtual Threads run without a JVM", "Virtual Threads do not have call stacks", "Virtual Threads execute directly on network cards"], "Virtual Threads decouple Java threads from OS threads: the JVM mounts virtual threads onto OS carrier threads, unmounting them during blocking I/O without blocking the underlying OS thread."],
  ["System.identityHashCode vs Object.hashCode", "Hard", "Oracle / SCJP", "What does `System.identityHashCode(obj)` return for an object that has overridden `hashCode()`?", "", ["It returns the original default hash code computed from the object identity, ignoring the overridden hashCode() method", "It calls obj.hashCode() directly", "It always returns 0", "It throws an UnsupportedOperationException"], "System.identityHashCode(obj) returns the default hash code that would have been returned by Object.hashCode(), regardless of whether obj's class overrides hashCode()."],
  ["Floating Point -0.0 vs +0.0", "Hard", "Google Screening", "How do `+0.0 == -0.0` and `Double.valueOf(+0.0).equals(Double.valueOf(-0.0))` evaluate in Java?", "", ["+0.0 == -0.0 evaluates to true, whereas Double.valueOf(+0.0).equals(Double.valueOf(-0.0)) evaluates to false", "+0.0 == -0.0 evaluates to false; equals() evaluates to true", "Both evaluate to true", "Both evaluate to false"], "Primitive == treats +0.0 and -0.0 as equal (true); Double.equals() complies with IEEE-754 total ordering where +0.0 and -0.0 have distinct bit patterns and are NOT equal (false)."]
];

topicsPf2.forEach((item, idx) => {
  const [subtopic, diff, pat, qText, code, opts, takeaway] = item;
  pf2.push({
    subtopic,
    difficulty: diff,
    pattern: pat,
    question: qText,
    code: code || "",
    options: opts,
    correctIndex: 0,
    explanation: takeaway + " Real screening questions frequently test this exact architectural nuance.",
    takeaway
  });
});

pf2.forEach((q, i) => {
  q.id = `pf-${String(i + 51).padStart(3, "0")}`;
  q.topic = "Programming Fundamentals";
  q.topicSlug = "programming-fundamentals";
  q.language = "Java";
  q.questionType = q.code ? "Output Tracing" : "Conceptual Trap";
});

console.log("PF2 generated count:", pf2.length);
fs.writeFileSync(path.join(chunksDir, "programming-fundamentals-2.json"), JSON.stringify(pf2, null, 2), "utf8");

// Now build PF3: questions 101 to 150
const pf3Items = [
  ["Class Literal Primitive vs Wrapper", "Medium", "TCS NQT / Cognizant", "What is the relationship between `int.class` and `Integer.TYPE` in Java?", "", ["int.class and Integer.TYPE refer to the exact same Class instance representing the primitive type int", "int.class refers to Integer.class", "Integer.TYPE is null", "int.class throws a compilation error"], "In Java, primitive type class literals (int.class, double.class) are identical to their wrapper TYPE constants (Integer.TYPE, Double.TYPE)."],
  ["Integer.class vs int.class", "Medium", "Infosys / Wipro", "Does `int.class == Integer.class` evaluate to true or false in Java?", "", ["false, because int.class represents the primitive type int, whereas Integer.class represents the wrapper class java.lang.Integer", "true, due to autoboxing of class literals", "Compilation error: cannot compare different class types", "Throws a ClassCastException"], "Primitive types and their corresponding wrapper reference classes have distinct Class instances: int.class != Integer.class."],
  ["Static Nested Class vs Inner Class", "Medium", "Accenture / Capgemini", "What is the fundamental architectural difference between a `static nested class` and an `inner class` in Java?", "", ["An inner class holds an implicit reference to an instance of the enclosing outer class (Outer.this); a static nested class does not", "A static nested class cannot contain static methods", "An inner class can be instantiated without an outer class instance", "There is no difference; static nested classes were deprecated in Java 5"], "Non-static inner classes retain an implicit reference to an enclosing outer class instance; static nested classes do not."],
  ["Instantiating Non-Static Inner Class", "Medium", "SCJP / Head First Java", "What is the correct syntax to instantiate an inner class `Inner` from outside its enclosing class `Outer`?", "", ["Outer outer = new Outer(); Outer.Inner inner = outer.new Inner();", "Outer.Inner inner = new Outer.Inner();", "Inner inner = new Inner(outer);", "Outer.Inner inner = Outer.new Inner();"], "Non-static inner classes require an active outer instance for creation: outerInstance.new Inner()."],
  ["Local Inner Class Scope", "Medium", "Cognizant / TCS", "Where can a local inner class (a class declared inside a method body) be instantiated in Java?", "", ["Strictly within the method body where it is declared, and only AFTER its class declaration statement", "Anywhere within the same package", "Inside static blocks of the enclosing class", "By any external class via reflection"], "Local inner classes have scope confined strictly to the declaring block/method and can only be used after their definition."],
  ["Anonymous Inner Class Inheritance Limit", "Medium", "Wipro / Infosys", "How many classes or interfaces can an anonymous inner class simultaneously extend or implement?", "", ["Exactly one class OR exactly one interface (never both, and never more than one)", "One class and multiple interfaces", "Up to two interfaces", "Unlimited interfaces"], "An anonymous inner class is declared with an expression that either extends exactly one parent class OR implements exactly one interface."],
  ["Enum Implicit Superclass", "Easy", "TCS NQT / Accenture", "What class does every `enum` declaration in Java implicitly extend?", "", ["java.lang.Enum<E>", "java.lang.Object directly with no intermediate superclass", "java.lang.Number", "java.util.Enumeration"], "All Java enums implicitly extend java.lang.Enum<E>. Because Java does not permit multiple class inheritance, enums cannot extend any other class."],
  ["Enum Constructor Visibility", "Medium", "SCJP / Oracle", "What access modifier is permitted on constructors inside a Java `enum`?", "", ["private or package-private (default); declaring an enum constructor public or protected causes a compile-time error", "public only", "protected only", "Any access modifier is permitted"], "Enum constructors cannot be invoked with new; they are invoked only by the JVM during enum constant initialization, so public/protected is illegal."],
  ["Enum values() Method Memory Sizing", "Hard", "Google / Top Tech", "What performance characteristic should be kept in mind when calling `Day.values()` frequently inside high-throughput loops?", "", ["values() returns a freshly cloned copy of the internal enum constant array on every invocation to prevent modification, incurring allocation overhead", "values() returns a direct pointer to internal array with no allocation", "values() is synchronized and causes thread deadlocks", "values() performs network lookups"], "Because arrays in Java are mutable, the compiler-generated values() method clones the underlying array on every call to defend against mutations."],
  ["EnumSet Efficiency", "Hard", "Google / Amazon", "Why is `EnumSet` extraordinarily fast and memory-efficient compared to `HashSet` for enum types?", "", ["It is internally implemented as a single bit-vector (a single long primitive for enums with <= 64 constants), using bitwise machine instructions", "It disables garbage collection", "It uses multi-threaded parallel hashing", "It stores elements on disk"], "EnumSet uses a bit-vector (RegularEnumSet backed by a single long for <= 64 elements), allowing operations to run in single CPU bitwise cycles."],
  ["Reflection setAccessible True", "Medium", "Infosys SP / TCS Digital", "What does calling `field.setAccessible(true)` via Java Reflection accomplish?", "", ["It suppresses Java language access control checks, allowing private fields and methods to be read or invoked", "It changes the access modifier in bytecode permanently", "It makes the field thread-safe", "It prevents garbage collection of the field"], "setAccessible(true) bypasses standard Java access checks, granting reflection access to private and protected members."],
  ["Reflection newInstance Deprecation", "Hard", "Oracle / SCJP", "Why was `Class.newInstance()` deprecated in Java 9 in favor of `clazz.getDeclaredConstructor().newInstance()`?", "", ["Class.newInstance() bypasses constructor exception checking (throws checked exceptions undeclared) and ignores private constructors", "Class.newInstance() only worked for abstract classes", "getDeclaredConstructor is 1000 times faster", "Reflection is removed in Java 9"], "Class.newInstance() could not handle constructors with parameters and awkwardly propagated checked exceptions without throws declarations."],
  ["ClassLoader getResourceAsStream", "Medium", "Accenture / Cognizant", "What does `getClass().getClassLoader().getResourceAsStream(\"config.properties\")` return if the resource is found on the classpath?", "", ["A java.io.InputStream to read the resource bytes", "A File object representing disk path", "A String containing the text", "A URL connection object"], "getResourceAsStream searches the classpath and returns an active InputStream for reading resource contents packaged in JARs or directories."],
  ["Java Serialization UID Purpose", "Medium", "TCS NQT / Wipro", "What is the purpose of declaring `private static final long serialVersionUID` in a Serializable class?", "", ["It acts as a version control identifier during deserialization to verify that the sender and receiver have compatible class definitions", "It specifies the maximum file size when serialized", "It encrypts the serialized stream", "It generates a unique primary key in the database"], "serialVersionUID verifies that loaded class definitions match the serialized byte stream; if mismatched, an InvalidClassException is thrown."],
  ["Externalizable vs Serializable", "Hard", "Google / Amazon", "What is the primary difference between `java.io.Serializable` and `java.io.Externalizable`?", "", ["Serializable is a marker interface with automatic JVM reflection serialization; Externalizable gives complete manual control via writeExternal() and readExternal()", "Externalizable cannot serialize strings", "Serializable requires implementing 5 methods", "Externalizable is deprecated"], "Serializable uses automatic reflection serialization; Externalizable requires manual implementation of writeExternal() and readExternal()."],
  ["Custom Serialized readObject Private", "Hard", "SCJP / Oracle", "When customizing serialization in a class by defining `readObject(ObjectInputStream in)`, what must its access modifier be?", "", ["private", "public", "protected", "static public"], "The serialization protocol requires that custom writeObject() and readObject() methods be declared private so they cannot be called or overridden."],
  ["Immutable Class Design Rules", "Medium", "Infosys InfyTQ / Google", "Which of the following is NOT a required rule for designing a fully immutable class in Java?", "", ["Every field must have a public setter method", "Declare the class as final (or use private constructors) so it cannot be subclassed", "Make all fields private and final", "Perform defensive copying on mutable constructor arguments and getter returns"], "An immutable class must NEVER provide setter methods that mutate state."],
  ["Defensive Copying in Constructors", "Hard", "Google Screening", "Why must a constructor make a defensive copy of a mutable `Date` object passed as an argument?", "", ["Because the caller retains a reference to the original Date object and could mutate it externally, breaching encapsulation", "Because Java does not allow passing Date objects", "Because Date objects are automatically garbage collected", "Because constructors cannot store reference variables"], "If the constructor assigns this.date = date directly, the caller can mutate date later, compromising the immutability of the enclosing object."],
  ["Cloneable Interface and clone() Method", "Medium", "TCS NQT / Cognizant", "What happens if a class invokes `super.clone()` without declaring that it `implements Cloneable`?", "", ["It throws a CloneNotSupportedException at runtime", "It compiles and clones normally", "It returns null", "It creates an infinite loop"], "Object.clone() checks whether the instance implements Cloneable; if not, it throws a runtime CloneNotSupportedException."],
  ["Shallow Copy vs Deep Copy", "Medium", "Accenture / Wipro", "What is the result of performing a shallow copy on an object that contains references to other objects?", "", ["The cloned object gets copies of the reference addresses, meaning both objects point to and share the same underlying sub-objects", "All sub-objects are recursively duplicated", "The original object is destroyed", "All primitive fields are set to zero"], "A shallow copy duplicates primitive fields but copies only the reference addresses of nested objects, sharing them with the original."],
  ["Java 8 Interface Static Methods", "Easy", "Capgemini / Infosys", "How are static methods declared inside an interface invoked in Java 8+?", "", ["By using the InterfaceName qualifier directly (e.g., InterfaceName.staticMethod())", "Through an instance of the implementing class (e.g., obj.staticMethod())", "By using the super keyword", "Static methods cannot be called in interfaces"], "Interface static methods are not inherited by implementing classes; they MUST be invoked directly on the interface name."],
  ["Java 9 Interface Private Methods", "Medium", "SCJP / Oracle", "What was the motivation for allowing `private` methods inside interfaces in Java 9?", "", ["To share common helper code between multiple default methods within the interface without exposing the helper methods publicly", "To hide the interface from implementing classes", "To replace abstract methods", "To allow private variables in interfaces"], "Java 9 introduced private and private static methods in interfaces solely to facilitate helper code refactoring between default methods."],
  ["Functional Interface Definition", "Easy", "TCS NQT / Cognizant", "What defines a **Functional Interface** in Java?", "", ["An interface that contains exactly ONE abstract method (it may contain any number of default or static methods)", "An interface with no methods at all", "An interface that extends Runnable", "An interface with exactly two methods"], "A functional interface has exactly one abstract method (Single Abstract Method / SAM), allowing it to be implemented by lambdas."],
  ["@FunctionalInterface Annotation", "Easy", "Wipro / Accenture", "Is the `@FunctionalInterface` annotation strictly mandatory for an interface to be used as a lambda target in Java?", "", ["No, it is an informative compiler check; any interface with exactly one abstract method is functional whether annotated or not", "Yes, lambdas fail without @FunctionalInterface", "Yes, the JVM refuses to load unannotated interfaces", "No, but it is required for default methods"], "@FunctionalInterface is an optional check that causes a compiler error if the interface does not satisfy SAM requirements."],
  ["Method Reference Types", "Medium", "Infosys SP / TCS Digital", "What type of method reference is `String::compareToIgnoreCase`?", "", ["Reference to an instance method of an arbitrary object of a particular type", "Reference to a static method", "Reference to an instance method of a particular object", "Reference to a constructor"], "String::compareToIgnoreCase is an unbound instance method reference where the first lambda argument becomes the target: (a, b) -> a.compareToIgnoreCase(b)."],
  ["Constructor Reference Syntax", "Easy", "Cognizant / Capgemini", "What is the syntax for a constructor reference in Java 8+?", "", ["ClassName::new", "ClassName::create", "new ClassName::()", "ClassName.new()"], "Constructor references use the ClassName::new syntax (e.g., ArrayList::new), matching appropriate functional interface factory methods."],
  ["Variable Arity Method Varargs Parameter Position", "Easy", "TCS NQT / Wipro", "Which method header causes a compile-time error regarding varargs (`...`) in Java?", "", ["void display(int... nums, String name) // varargs is not last", "void display(String name, int... nums)", "void display(int... nums)", "void display(String a, double b, int... nums)"], "In Java, the variable arity (varargs) parameter MUST be the last parameter in the method signature, and at most one varargs parameter is allowed."],
  ["Overriding Varargs with Array", "Hard", "SCJP / Oracle", "Can a subclass override a method `void process(int[] arr)` by declaring `void process(int... arr)`?", "", ["Yes, because bytecode treats int... as int[] under the hood, making their method signatures identical to the compiler", "No, they are treated as two distinct methods", "No, it causes an AmbiguousOverrideException", "Yes, but only in abstract classes"], "Varargs int... compiles into int[] in bytecode. Both method signatures are identical, so they override each other cleanly."],
  ["Covariant Array Subtyping Flaw", "Hard", "Google Screening", "Why is Java array subtyping (`Integer[]` is a subtype of `Number[]`) considered a type-system flaw that required runtime checks?", "", ["Because it allows assigning a Double into an Integer[] via a Number[] reference, necessitating runtime ArrayStoreException checks", "Because it slows down CPU cache", "Because primitive arrays cannot be cloned", "Because arrays cannot hold null"], "Array covariance allows Object[] o = new String[5]; o[0] = 10; which compiles cleanly but fails at runtime with ArrayStoreException."],
  ["Generic Invariance", "Hard", "Google / Amazon", "Unlike arrays, Java Generics are **invariant**. What does invariance mean for `List<Integer>` and `List<Number>`?", "", ["List<Integer> is NOT a subtype of List<Number>, preventing dangerous runtime type pollution at compile time", "List<Integer> can hold any Number", "List<Number> is a subtype of List<Integer>", "Both can be cast to each other freely"], "Generics are invariant: List<Integer> does not extend List<Number>. This ensures compile-time type safety without runtime array store checks."],
  ["Wildcards Upper Bounded Extends", "Medium", "Infosys SP / TCS Digital", "In Java generics, what is the producer-consumer rule for `List<? extends Number>` (PECS)?", "", ["Producer Extends: You can read Number elements from the list, but you cannot add any new elements (except null) to it", "You can add any Number to the list", "You can only add Integer to the list", "The list is deleted when read"], "PECS: Producer Extends, Consumer Super. An upper-bounded wildcard (? extends T) produces items of type T; you cannot add elements to it."],
  ["Wildcards Lower Bounded Super", "Medium", "Google / Amazon", "In Java generics, what does `List<? super Integer>` permit you to do?", "", ["Consumer Super: You can safely write/add Integer objects into the list", "You can only read Integer objects from the list", "You can add Double objects to the list", "It throws a ClassCastException"], "A lower-bounded wildcard (? super T) acts as a consumer: you can safely add objects of type T (or subtypes) into the collection."],
  ["Type Erasure in Generics", "Hard", "Google Screening", "What happens to generic type parameters (like `<T>`) during Java compilation due to **Type Erasure**?", "", ["The compiler strips all generic type arguments, replacing unbounded types with Object (or bound types) and inserting casts in bytecode", "The JVM creates a separate compiled class for every instantiated type parameter", "Types are preserved in machine code registers", "The JVM throws an ErasureException"], "Java implements generics via Type Erasure for backwards compatibility: all type parameters are erased to Object or their bounds in .class bytecode."],
  ["Cannot Create Generic Array", "Hard", "SCJP / Oracle", "Why does `List<String>[] arr = new List<String>[10];` cause a compile-time error in Java?", "", ["Because generic type information is erased at runtime, making it impossible for the JVM to verify array store safety (generic array creation is illegal)", "Because arrays cannot hold collections", "Because List is an interface", "Because arrays must have size <= 5"], "Generic array creation is disallowed because type erasure removes type arguments, preventing the JVM from enforcing ArrayStoreException type safety."],
  ["Bridge Methods in Generics", "Hard", "Google / Top Tech", "Why does the Java compiler generate synthetic **bridge methods** in bytecode for classes implementing generic interfaces?", "", ["To preserve method overriding and polymorphism in the presence of type erasure", "To bridge network connections", "To connect JNI methods to C++", "To allow multiple inheritance"], "When a class implements a parameterized interface, type erasure would cause signature mismatches. The compiler generates synthetic bridge methods to maintain overriding."],
  ["Heap Pollution in Varargs", "Hard", "Oracle / SCJP", "What causes **Heap Pollution** in Java?", "", ["When a variable of a parameterized type refers to an object that is not of that parameterized type, typically through raw types or generic varargs", "When heap memory runs out", "When garbage collection is disabled", "When static variables are reassigned"], "Heap pollution occurs when a generic reference points to an object of an incompatible type, often causing unexpected ClassCastExceptions."],
  ["@SafeVarargs Annotation", "Medium", "Cognizant / Accenture", "When can the `@SafeVarargs` annotation be legally applied in Java?", "", ["Only on static methods, final instance methods, or private instance methods that declare a generic varargs parameter", "On any method in an interface", "On non-final public methods", "On variable declarations"], "@SafeVarargs asserts that the method does not perform unsafe operations on its varargs array. It can only be applied to non-overridable methods (static, final, private)."],
  ["Diamond Operator Type Inference", "Easy", "TCS NQT / Wipro", "What does the diamond operator `<>` introduced in Java 7 accomplish?", "", ["It allows the compiler to infer generic type arguments for constructors from the variable declaration context (`List<String> list = new ArrayList<>();`)", "It performs fast Bitwise XOR", "It creates immutable sets", "It enables multiple inheritance"], "The diamond operator <> prompts the compiler to infer constructor generic type arguments from context, eliminating redundant typing."],
  ["Java Assertions -da Flag", "Easy", "Capgemini / Infosys", "What does the JVM command-line option `-da` (or `-disableassertions`) do?", "", ["It explicitly disables assertion checking for all application classes", "It disables dynamic array allocation", "It deletes assertions from compiled bytecode", "It terminates daemon threads"], "-da explicitly disables runtime evaluation of assert statements, which is the default JVM behavior."],
  ["Class.isInstance vs instanceof", "Medium", "Google Screening", "How does `String.class.isInstance(obj)` behave when `obj` is null?", "", ["It returns false without throwing an exception, identically to (obj instanceof String)", "It throws a NullPointerException", "It returns true", "It throws a ClassCastException"], "Both (obj instanceof Type) and Type.class.isInstance(obj) evaluate to false when obj is null, without throwing NullPointerException."],
  ["System.exit() and Finally Block", "Medium", "TCS NQT / Infosys", "Under which circumstance will a `finally` block in Java GUARANTEED NOT to execute?", "", ["When System.exit(0) is called inside the try block", "When an uncaught RuntimeException is thrown in the try block", "When the try block contains an explicit return statement", "When an Error such as OutOfMemoryError occurs in another thread"], "Calling System.exit() halts the JVM immediately, bypassing any enclosing finally blocks."],
  ["Runtime.getRuntime().halt()", "Hard", "Amazon / Google", "How does `Runtime.getRuntime().halt(status)` differ from `System.exit(status)` in Java?", "", ["halt() terminates the JVM forcibly without invoking registered shutdown hooks or finalizers", "halt() waits for all threads to terminate naturally", "halt() throws a SecurityException by default", "halt() is only available in Java 1.0"], "Runtime.halt() forcibly kills the JVM immediately without running shutdown hooks or finalizers."],
  ["Daemon Thread Configuration Rule", "Medium", "Cognizant / Wipro", "What happens if you invoke `thread.setDaemon(true)` after calling `thread.start()`?", "", ["The JVM throws an IllegalThreadStateException at runtime", "The thread silently converts to daemon mode", "The method call is ignored with a compiler warning", "The thread terminates immediately"], "A thread's daemon status can only be set before starting; calling setDaemon() on an active thread throws IllegalThreadStateException."],
  ["Class Initialization Concurrency Lock", "Hard", "Google / Top Tech", "How does the JVM guarantee thread safety during static class initialization (static blocks and static variable initializers)?", "", ["The JVM acquires an internal unique initialization lock for that Class object, serializing initialization across threads", "By spinning on an atomic boolean flag in user space", "By disabling thread preemption across all CPU cores", "It does not guarantee thread safety; static initializers can run concurrently"], "JLS 12.4.2 mandates that the JVM acquires a class-specific initialization lock so only one thread executes static initializers."],
  ["Deprecation of Object.finalize()", "Medium", "Oracle / SCJP", "Why was `Object.finalize()` deprecated in Java 9 and marked for removal?", "", ["Its execution timing is non-deterministic, can resurrect objects, cause thread starvation, and ignores thrown exceptions", "It required 64-bit CPU architecture", "Because garbage collection was replaced by manual memory freeing", "Because final methods cannot be overridden"], "finalize() suffers from non-deterministic execution, deadlocks, performance penalties, and object resurrection flaws."],
  ["SoftReference vs WeakReference GC Semantics", "Hard", "Amazon / Google", "What is the difference in garbage collection reclamation policy between `SoftReference` and `WeakReference`?", "", ["SoftReferences are cleared only when memory is low and GC urgently needs heap, while WeakReferences are cleared on the very next GC cycle if no strong references exist", "WeakReferences are never collected", "SoftReferences cannot hold collections", "Both are collected simultaneously during Minor GC"], "SoftReferences are retained as long as memory permits (ideal for memory-sensitive caches), whereas WeakReferences are cleared during the next GC."],
  ["PhantomReference and ReferenceQueue", "Hard", "Oracle / Top Tech", "What is unique about the `get()` method of a `java.lang.ref.PhantomReference`?", "", ["It always returns null by design, ensuring the object cannot be resurrected before post-mortem cleanup", "It returns the referent until finalization", "It throws an UnsupportedOperationException", "It returns a deep copy of the object"], "PhantomReference.get() always returns null to prevent referent resurrection, allowing safe post-mortem cleanup via ReferenceQueue."],
  ["ClassLoader Delegation Model", "Medium", "TCS Digital / Infosys SP", "In standard Java parent-first ClassLoader delegation, what is the exact order of class loaders queried to load a class?", "", ["Bootstrap ClassLoader -> Platform/Extension ClassLoader -> Application/System ClassLoader", "Application ClassLoader -> Bootstrap ClassLoader -> Extension ClassLoader", "System ClassLoader directly without querying parents", "Platform ClassLoader -> Bootstrap ClassLoader -> Custom ClassLoader"], "Java uses hierarchical parent-first delegation: queries Bootstrap, then Platform/Extension, then Application ClassLoader."],
  ["JIT Tiered Compilation Execution", "Hard", "Top Tech / Google", "What is the purpose of **Tiered Compilation** (enabled by default in Java 8+ via HotSpot)?", "", ["It balances fast startup via interpreter and C1 client compiler with maximum peak performance via C2 server compiler profiling", "It compiles bytecode ahead-of-time to C++ source", "It interprets bytecode on the GPU", "It disables garbage collection during loop execution"], "Tiered compilation uses Tier 1-3 (C1) for rapid startup and profiling counters, then recompiles hot methods with C2 (Tier 4) for peak optimizations."],
  ["String Deduplication in G1GC", "Hard", "Google / Amazon", "How does G1 Garbage Collector's String Deduplication (`-XX:+UseStringDeduplication`) optimize memory in Java?", "", ["It identifies duplicate String instances across the heap and points their internal char/byte arrays to the same shared backing array", "It deletes all identical strings", "It moves all strings to Metaspace", "It converts all strings to byte arrays in C heap"], "G1 string deduplication scans young generation survivors during GC pauses and shares internal byte[] arrays among duplicate String objects to save heap."]
];

const pf3 = [];
pf3Items.forEach((item, idx) => {
  const [subtopic, diff, pat, qText, code, opts, takeaway] = item;
  pf3.push({
    id: `pf-${String(idx + 101).padStart(3, "0")}`,
    topic: "Programming Fundamentals",
    topicSlug: "programming-fundamentals",
    subtopic,
    language: "Java",
    questionType: code ? "Output Tracing" : "Conceptual Trap",
    difficulty: diff,
    pattern: pat,
    question: qText,
    code: code || "",
    options: opts,
    correctIndex: 0,
    explanation: takeaway + " This is a classic, high-frequency technical screening question asked in top placement exams.",
    takeaway
  });
});

console.log("PF3 generated count:", pf3.length);
fs.writeFileSync(path.join(chunksDir, "programming-fundamentals-3.json"), JSON.stringify(pf3, null, 2), "utf8");

console.log("Successfully generated PF-2 and PF-3!");
